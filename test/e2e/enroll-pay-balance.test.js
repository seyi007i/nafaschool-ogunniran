import assert from "node:assert/strict";
import test from "node:test";
import { createPupil, loadBalance, recordCashPayment } from "../../client/src/payment-flow.js";
import { MemoryStore, createApp } from "../../dist/server.js";

test("enroll, record a payment, and retrieve the server-computed balance", async () => {
  const previousD = process.env.D;
  process.env.D = "2";
  const server = createApp(new MemoryStore());
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const apiUrl = `http://127.0.0.1:${server.address().port}`;
    const pupil = await createPupil(apiUrl, {
      name: "Test Pupil",
      className: "CM2",
      guardianName: "Test Guardian",
      guardianPhone: "+224000000000",
    });
    const payment = await recordCashPayment(apiUrl, {
      pupilId: pupil.id,
      amount: 20_000,
      method: "cash",
      requestId: "e2e-enroll-pay-1",
    });
    const balance = await loadBalance(apiUrl, pupil.id);

    assert.equal(payment.amount, 20_000);
    assert.equal(balance.fee, 55_000);
    assert.equal(balance.totalPaid, 20_000);
    assert.equal(balance.outstandingBalance, 35_000);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (previousD === undefined) delete process.env.D;
    else process.env.D = previousD;
  }
});
