import assert from "node:assert/strict";
import test from "node:test";
import { confirmMobileMoneyPayment } from "../../client/src/payment-flow.js";
import { MemoryStore, createApp } from "../../dist/server.js";

async function withD(value, callback) {
  const previousD = process.env.D;
  process.env.D = value;
  try {
    await callback();
  } finally {
    if (previousD === undefined) delete process.env.D;
    else process.env.D = previousD;
  }
}

test("dropped verification connection leaves the payment unrecorded and unconfirmed", async () => {
  await withD("2", async () => {
    const store = new MemoryStore();
    let providerVerified = false;
    const provider = {
      async createCheckout(intent) {
        return `https://checkout.test/${intent.providerReference}`;
      },
      async verifyTransaction() {
        providerVerified = true;
        return {
          status: "successful",
          txRef: "nafa-mobile-e2e",
          amount: 10_000,
          currency: "XOF",
        };
      },
    };
    const server = createApp(store, () => true, provider);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const pupil = await store.createPupil({
        name: "Awa Diallo",
        className: "CM2",
        guardianName: "Mariama Diallo",
        guardianPhone: "+224700000000",
      });
      const address = `http://127.0.0.1:${server.address().port}`;
      const checkout = await fetch(`${address}/mobile-money/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pupilId: pupil.id,
          amount: 10_000,
          email: "parent@example.test",
          requestId: "mobile-e2e",
        }),
      });
      assert.equal(checkout.status, 201);

      let clientConfirmed = false;
      await assert.rejects(
        confirmMobileMoneyPayment(
          address,
          { requestId: "mobile-e2e", transactionId: "provider-tx-e2e" },
          () => {
            clientConfirmed = true;
          },
          async () => {
            throw new TypeError("Network connection lost.");
          },
        ),
        /Network connection lost/,
      );
      assert.equal(clientConfirmed, false);
      assert.equal(providerVerified, false);
      assert.equal((await store.listPayments(pupil.id)).length, 0);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
