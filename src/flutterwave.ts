import type { PaymentIntentRecord } from "./store.js";

export interface FlutterwaveVerification {
  status: string;
  txRef: string;
  amount: number;
  currency: string;
}

export interface FlutterwaveProvider {
  createCheckout(intent: PaymentIntentRecord): Promise<string>;
  verifyTransaction(transactionId: string): Promise<FlutterwaveVerification>;
}

const API_URL = "https://api.flutterwave.com/v3";

async function providerRequest(path: string, init: RequestInit): Promise<unknown> {
  const secretKey = process.env.FLW_SECRET_KEY;
  if (!secretKey) {
    throw new Error("FLW_SECRET_KEY is not configured.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error("Flutterwave returned an invalid response.");
  }
  if (!response.ok || typeof result !== "object" || result === null) {
    throw new Error("Flutterwave request failed.");
  }
  return result;
}

function getData(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || !("data" in value)) {
    throw new Error("Flutterwave returned an invalid response.");
  }
  const data = value.data;
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("Flutterwave returned an invalid response.");
  }
  return data as Record<string, unknown>;
}

export const flutterwaveProvider: FlutterwaveProvider = {
  async createCheckout(intent) {
    const redirectUrl = process.env.FLW_REDIRECT_URL;
    if (!redirectUrl) {
      throw new Error("FLW_REDIRECT_URL is not configured.");
    }

    const result = await providerRequest("/payments", {
      method: "POST",
      body: JSON.stringify({
        tx_ref: intent.providerReference,
        amount: intent.amount,
        currency: intent.currency,
        redirect_url: redirectUrl,
        customer: { email: intent.email },
        customizations: { title: "NafaSchool fees" },
      }),
    });
    const data = getData(result);
    if (typeof data.link !== "string" || !URL.canParse(data.link)) {
      throw new Error("Flutterwave did not provide a checkout link.");
    }
    return data.link;
  },

  async verifyTransaction(transactionId) {
    const result = await providerRequest(
      `/transactions/${encodeURIComponent(transactionId)}/verify`,
      { method: "GET" },
    );
    const data = getData(result);
    const amount = data.amount;
    if (
      typeof data.status !== "string" ||
      typeof data.tx_ref !== "string" ||
      typeof amount !== "number" ||
      !Number.isSafeInteger(amount) ||
      typeof data.currency !== "string"
    ) {
      throw new Error("Flutterwave returned an invalid verification response.");
    }
    return {
      status: data.status,
      txRef: data.tx_ref,
      amount,
      currency: data.currency,
    };
  },
};
