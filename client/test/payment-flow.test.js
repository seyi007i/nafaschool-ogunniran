import assert from "node:assert/strict";
import test from "node:test";
import {
  confirmMobileMoneyPayment,
  initialPaymentState,
  loadPupils,
} from "../src/payment-flow.js";

test("payment screen starts in idle state", () => {
  assert.equal(initialPaymentState().status, "idle");
});

test("empty pupil list is returned for the screen's empty state", async () => {
  const pupils = await loadPupils("http://school.test", async () => ({
    ok: true,
    json: async () => ({ pupils: [] }),
  }));
  assert.deepEqual(pupils, []);
});

test("a dropped network during verification is an error, never a successful payment", async () => {
  let confirmed = false;
  await assert.rejects(
    confirmMobileMoneyPayment(
      "http://school.test",
      { requestId: "mobile-1", transactionId: "tx-1" },
      () => {
        confirmed = true;
      },
      async () => {
        throw new TypeError("Network connection lost.");
      },
    ),
    /Network connection lost/,
  );
  assert.equal(confirmed, false);
});

test("provider verification errors remain visible to the client", async () => {
  await assert.rejects(
    confirmMobileMoneyPayment(
      "http://school.test",
      { requestId: "mobile-1", transactionId: "tx-1" },
      () => assert.fail("Payment must not be marked confirmed."),
      async () => ({
        ok: false,
        status: 503,
        json: async () => ({ error: "Payment provider unavailable." }),
      }),
    ),
    /Payment provider unavailable/,
  );
});
