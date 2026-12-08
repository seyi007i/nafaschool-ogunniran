import assert from "node:assert/strict";
import test from "node:test";
import { MemoryStore, createApp } from "../dist/server.js";

async function withD(value, callback) {
  const previousD = process.env.D;
  process.env.D = value;
  try {
    return await callback();
  } finally {
    if (previousD === undefined) delete process.env.D;
    else process.env.D = previousD;
  }
}

function request(server, method, path, body) {
  const address = server.address();
  return fetch(`http://127.0.0.1:${address.port}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).then(async (response) => ({
    status: response.status,
    body: await response.json(),
  }));
}

async function start(store, available = true, provider) {
  const server = createApp(store, () => available, provider);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return server;
}

test("POST /pupils validates required fields", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const server = await start(store);
    try {
      assert.equal((await request(server, "POST", "/pupils", { name: "Awa" })).status, 400);
      const created = await request(server, "POST", "/pupils", {
        name: "Awa Diallo",
        className: "CM2",
        guardianName: "Mariama Diallo",
        guardianPhone: "+224700000000",
      });
      assert.equal(created.status, 201);
      assert.ok(created.body.pupil.id);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("payment is idempotent and balance is computed on the server", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const server = await start(store);
    try {
      const pupil = await store.createPupil({
        name: "Awa Diallo",
        className: "CM2",
        guardianName: "Mariama Diallo",
        guardianPhone: "+224700000000",
      });
      const body = { pupilId: pupil.id, amount: 20_000, method: "cash", requestId: "receipt-1" };
      const first = await request(server, "POST", "/payments", body);
      const repeated = await request(server, "POST", "/payments", body);
      assert.equal(first.status, 201);
      assert.equal(repeated.status, 200);
      assert.equal(repeated.body.id, first.body.id);
      assert.equal((await store.listPayments(pupil.id)).length, 1);

      const balance = await request(server, "GET", `/pupils/${pupil.id}/balance`);
      assert.equal(balance.status, 200);
      assert.deepEqual(balance.body, {
        fee: 55_000,
        totalPaid: 20_000,
        installmentsUsed: 1,
        outstandingBalance: 35_000,
      });
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("pupil list supports the client's empty and selection states", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const server = await start(store);
    try {
      assert.deepEqual((await request(server, "GET", "/pupils")).body, { pupils: [] });
      await store.createPupil({
        name: "Awa Diallo",
        className: "CM2",
        guardianName: "Mariama Diallo",
        guardianPhone: "+224700000000",
      });
      assert.equal((await request(server, "GET", "/pupils")).body.pupils.length, 1);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("API CORS preflight allows the configured client origin only", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const server = await start(store);
    try {
      const address = `http://127.0.0.1:${server.address().port}/pupils`;
      const allowed = await fetch(address, {
        method: "OPTIONS",
        headers: { Origin: "http://localhost:8081" },
      });
      assert.equal(allowed.status, 204);
      assert.equal(allowed.headers.get("access-control-allow-origin"), "http://localhost:8081");
      const denied = await fetch(address, {
        method: "OPTIONS",
        headers: { Origin: "https://other.example" },
      });
      assert.equal(denied.headers.get("access-control-allow-origin"), null);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("mobile money is recorded only after provider verification and remains idempotent", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const provider = {
      async createCheckout(intent) {
        return `https://checkout.test/${intent.providerReference}`;
      },
      async verifyTransaction(transactionId) {
        assert.equal(transactionId, "provider-tx-1");
        return {
          status: "successful",
          txRef: "nafa-mobile-1",
          amount: 20_000,
          currency: "XOF",
        };
      },
    };
    const server = await start(store, true, provider);
    try {
      const pupil = await store.createPupil({
        name: "Awa Diallo",
        className: "CM2",
        guardianName: "Mariama Diallo",
        guardianPhone: "+224700000000",
      });
      const checkout = await request(server, "POST", "/mobile-money/checkout", {
        pupilId: pupil.id,
        amount: 20_000,
        email: "parent@example.test",
        requestId: "mobile-1",
      });
      assert.equal(checkout.status, 201);
      assert.equal(checkout.body.checkoutUrl, "https://checkout.test/nafa-mobile-1");
      assert.equal((await store.listPayments(pupil.id)).length, 0);

      const body = { requestId: "mobile-1", transactionId: "provider-tx-1" };
      const verified = await request(server, "POST", "/payments/verify", body);
      const repeated = await request(server, "POST", "/payments/verify", body);
      assert.equal(verified.status, 201);
      assert.equal(verified.body.method, "mobile_money");
      assert.equal(repeated.status, 200);
      assert.equal(repeated.body.id, verified.body.id);
      assert.equal((await store.listPayments(pupil.id)).length, 1);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("mobile-money verification rejects mismatches and never records an unverified payment", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const provider = {
      async createCheckout() {
        return "https://checkout.test/payment";
      },
      async verifyTransaction() {
        return {
          status: "failed",
          txRef: "nafa-not-the-right-ref",
          amount: 20_000,
          currency: "XOF",
        };
      },
    };
    const server = await start(store, true, provider);
    try {
      const pupil = await store.createPupil({
        name: "Awa Diallo",
        className: "CM2",
        guardianName: "Mariama Diallo",
        guardianPhone: "+224700000000",
      });
      await request(server, "POST", "/mobile-money/checkout", {
        pupilId: pupil.id,
        amount: 20_000,
        email: "parent@example.test",
        requestId: "mobile-fail",
      });
      const direct = await request(server, "POST", "/payments", {
        pupilId: pupil.id,
        amount: 20_000,
        method: "mobile_money",
        requestId: "bypass",
      });
      const failed = await request(server, "POST", "/payments/verify", {
        requestId: "mobile-fail",
        transactionId: "provider-tx-fail",
      });
      assert.equal(direct.status, 400);
      assert.equal(failed.status, 409);
      assert.equal((await store.listPayments(pupil.id)).length, 0);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("rejects unknown pupil, invalid amount, overpayment, and installment limit", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const server = await start(store);
    try {
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: "missing", amount: 1000, method: "cash", requestId: "unknown",
      })).status, 404);

      const pupil = await store.createPupil({
        name: "Awa Diallo", className: "CM2",
        guardianName: "Mariama Diallo", guardianPhone: "+224700000000",
      });
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: pupil.id, amount: 0, method: "cash", requestId: "zero",
      })).status, 400);
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: pupil.id, amount: 55_001, method: "cash", requestId: "over-before-installments",
      })).status, 409);
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: pupil.id, amount: 30_000, method: "cash", requestId: "one",
      })).status, 201);
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: pupil.id, amount: 25_000, method: "cash", requestId: "two",
      })).status, 201);
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: pupil.id, amount: 1000, method: "cash", requestId: "three",
      })).status, 409);
      assert.equal((await request(server, "POST", "/payments", {
        pupilId: pupil.id, amount: 100_000, method: "cash", requestId: "over",
      })).status, 409);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

test("returns 503 when the database is unavailable", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    const server = await start(store, false);
    try {
      const result = await request(server, "GET", "/pupils/anything/balance");
      assert.equal(result.status, 503);
      assert.equal(result.body.error, "Database unavailable.");
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
