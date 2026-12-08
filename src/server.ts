import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";
import type { Store, PupilRecord, PaymentRecord } from "./store.js";
import { getOutstandingBalance } from "./fees.js";

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getTermConfig(): { d: number; fee: number; installmentsAllowed: number } {
  const value = process.env.D;
  if (value === undefined || !/^\d+$/.test(value)) {
    throw new Error("D must be set to a non-negative integer.");
  }
  const d = Number(value);
  if (!Number.isSafeInteger(d)) {
    throw new RangeError("D must be a safe integer.");
  }
  return { d, fee: 45_000 + d * 5_000, installmentsAllowed: d };
}

export class MemoryStore implements Store {
  private readonly pupils = new Map<string, PupilRecord>();
  private readonly payments = new Map<string, PaymentRecord>();
  private readonly paymentsByRequest = new Map<string, PaymentRecord>();

  async createPupil(input: {
    name: string;
    className: string;
    guardianName: string;
    guardianPhone: string;
  }): Promise<PupilRecord> {
    const config = getTermConfig();
    const pupil: PupilRecord = {
      id: randomUUID(),
      name: input.name,
      className: input.className,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
      fee: config.fee,
      installmentsAllowed: config.installmentsAllowed,
    };
    this.pupils.set(pupil.id, pupil);
    return pupil;
  }

  async findPupil(id: string): Promise<PupilRecord | undefined> {
    return this.pupils.get(id);
  }

  async listPupils(): Promise<readonly PupilRecord[]> {
    return [...this.pupils.values()];
  }

  async findPaymentByRequestId(requestId: string): Promise<PaymentRecord | undefined> {
    return this.paymentsByRequest.get(requestId);
  }

  async recordPayment(input: {
    pupilId: string;
    amount: number;
    method: string;
    requestId: string;
  }): Promise<PaymentRecord> {
    const payment: PaymentRecord = {
      id: randomUUID(),
      pupilId: input.pupilId,
      amount: input.amount,
      method: input.method,
      requestId: input.requestId,
      recordedAt: new Date().toISOString(),
    };
    this.payments.set(payment.id, payment);
    this.paymentsByRequest.set(payment.requestId, payment);
    return payment;
  }

  async listPayments(pupilId: string): Promise<readonly PaymentRecord[]> {
    return [...this.payments.values()].filter((payment) => payment.pupilId === pupilId);
  }

  async close(): Promise<void> {}

  seedPupil(pupil: PupilRecord): void {
    this.pupils.set(pupil.id, pupil);
  }
}

async function readJson(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of request) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length === 0) return {};
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error();
    }
    return value as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

export function createApp(store: Store, isDatabaseAvailable: () => boolean = () => true) {
  return createServer(async (request, response) => {
    const allowedOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:8081";
    if (!request.headers.origin || request.headers.origin === allowedOrigin) {
      response.setHeader("Access-Control-Allow-Origin", allowedOrigin);
      response.setHeader("Vary", "Origin");
      response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (request.method === "OPTIONS") {
      response.writeHead(204);
      response.end();
      return;
    }

    try {
      if (!isDatabaseAvailable()) {
        throw new HttpError(503, "Database unavailable.");
      }

      const url = new URL(request.url ?? "/", "http://localhost");
      if (request.method === "GET" && url.pathname === "/pupils") {
        send(response, 200, { pupils: await store.listPupils() });
        return;
      }

      if (request.method === "POST" && url.pathname === "/pupils") {
        const body = await readJson(request);
        const name = typeof body.name === "string" ? body.name.trim() : "";
        const className = typeof body.className === "string" ? body.className.trim() : "";
        const guardianName = typeof body.guardianName === "string" ? body.guardianName.trim() : "";
        const guardianPhone = typeof body.guardianPhone === "string" ? body.guardianPhone.trim() : "";
        if (!name || !className || !guardianName || !guardianPhone) {
          throw new HttpError(400, "name, className, guardianName and guardianPhone are required.");
        }
        const pupil = await store.createPupil({ name, className, guardianName, guardianPhone });
        send(response, 201, { pupil });
        return;
      }

      if (request.method === "POST" && url.pathname === "/payments") {
        const body = await readJson(request);
        const pupilId = typeof body.pupilId === "string" ? body.pupilId : "";
        const requestId = typeof body.requestId === "string" ? body.requestId.trim() : "";
        const method = typeof body.method === "string" ? body.method.trim() : "";
        const amount = body.amount;
        if (!pupilId || !requestId || !method) {
          throw new HttpError(400, "pupilId, requestId and method are required.");
        }
        if (!Number.isSafeInteger(amount) || (amount as number) <= 0) {
          throw new HttpError(400, "amount must be a positive whole-number XOF amount.");
        }

        const repeated = await store.findPaymentByRequestId(requestId);
        if (repeated) {
          send(response, 200, repeated);
          return;
        }
        const pupil = await store.findPupil(pupilId);
        if (!pupil) throw new HttpError(404, "Pupil not found.");

        const previousPayments = await store.listPayments(pupilId);
        if (previousPayments.length >= pupil.installmentsAllowed) {
          throw new HttpError(409, "The pupil has reached the allowed payment installment count.");
        }
        const totalPaid = previousPayments.reduce((total, payment) => total + payment.amount, amount as number);
        if (totalPaid > pupil.fee) {
          throw new HttpError(409, "Payment would overpay the term fee.");
        }

        const payment = await store.recordPayment({
          pupilId,
          amount: amount as number,
          method,
          requestId,
        });
        send(response, 201, payment);
        return;
      }

      const balanceMatch = /^\/pupils\/([^/]+)\/balance$/.exec(url.pathname);
      if (request.method === "GET" && balanceMatch) {
        const pupilId = decodeURIComponent(balanceMatch[1] ?? "");
        const pupil = await store.findPupil(pupilId);
        if (!pupil) throw new HttpError(404, "Pupil not found.");
        const payments = await store.listPayments(pupilId);
        const outstandingBalance = getOutstandingBalance(payments.map((payment) => payment.amount));
        send(response, 200, {
          fee: pupil.fee,
          totalPaid: payments.reduce((total, payment) => total + payment.amount, 0),
          installmentsUsed: payments.length,
          outstandingBalance,
        });
        return;
      }

      throw new HttpError(404, "Route not found.");
    } catch (error) {
      if (error instanceof HttpError) {
        send(response, error.status, { error: error.message });
      } else {
        send(response, 503, { error: "Database unavailable." });
      }
    }
  });
}

if (process.argv[1]?.endsWith("server.js")) {
  const store = new MemoryStore();
  const port = Number(process.env.PORT ?? "3000");
  createApp(store).listen(port, () => {
    console.log(`NafaSchool API listening on port ${port}`);
  });
}
