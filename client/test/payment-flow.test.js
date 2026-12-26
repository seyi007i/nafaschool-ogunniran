import assert from "node:assert/strict";
import test from "node:test";
import {
  confirmMobileMoneyPayment,
  createPupil,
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

test("enrollment reports success only when the API returns a pupil record", async () => {
  const pupil = await createPupil("http://school.test", {
    name: "Test Pupil",
    className: "CM2",
    guardianName: "Test Guardian",
    guardianPhone: "+224000000000",
  }, async (_url, options) => {
    assert.equal(options.method, "POST");
    assert.equal(JSON.parse(options.body).name, "Test Pupil");
    return {
      ok: true,
      json: async () => ({ pupil: { id: "pupil-1", name: "Test Pupil" } }),
    };
  });
  assert.equal(pupil.id, "pupil-1");

  await assert.rejects(
    createPupil("http://school.test", {
      name: "Test Pupil",
      className: "CM2",
      guardianName: "Test Guardian",
      guardianPhone: "+224000000000",
    }, async () => ({ ok: true, json: async () => ({}) })),
    /invalid pupil record/,
  );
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
