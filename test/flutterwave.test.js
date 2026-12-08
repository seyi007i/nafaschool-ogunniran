import assert from "node:assert/strict";
import test from "node:test";
import { flutterwaveProvider } from "../dist/flutterwave.js";

test("Flutterwave checkout and verification use server credentials and typed results", async () => {
  const previousKey = process.env.FLW_SECRET_KEY;
  const previousRedirect = process.env.FLW_REDIRECT_URL;
  const originalFetch = globalThis.fetch;
  const calls = [];
  process.env.FLW_SECRET_KEY = "FLWSECK_TEST-secret";
  process.env.FLW_REDIRECT_URL = "https://callback.example.test/return";
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    const result = calls.length === 1
      ? { status: "success", data: { link: "https://checkout.example.test/session" } }
      : {
        status: "success",
        data: {
          status: "successful",
          tx_ref: "nafa-test-1",
          amount: 10_000,
          currency: "XOF",
        },
      };
    return { ok: true, json: async () => result };
  };

  try {
    const intent = {
      requestId: "test-1",
      pupilId: "pupil-1",
      amount: 10_000,
      currency: "XOF",
      providerReference: "nafa-test-1",
      email: "parent@example.test",
    };
    assert.equal(await flutterwaveProvider.createCheckout(intent), "https://checkout.example.test/session");
    assert.equal(calls[0].options.headers.Authorization, "Bearer FLWSECK_TEST-secret");
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      tx_ref: "nafa-test-1",
      amount: 10_000,
      currency: "XOF",
      redirect_url: "https://callback.example.test/return",
      customer: { email: "parent@example.test" },
      customizations: { title: "NafaSchool fees" },
    });

    assert.deepEqual(await flutterwaveProvider.verifyTransaction("txn/1"), {
      status: "successful",
      txRef: "nafa-test-1",
      amount: 10_000,
      currency: "XOF",
    });
    assert.equal(
      calls[1].url,
      "https://api.flutterwave.com/v3/transactions/txn%2F1/verify",
    );
    assert.equal(calls[1].options.method, "GET");
  } finally {
    globalThis.fetch = originalFetch;
    if (previousKey === undefined) delete process.env.FLW_SECRET_KEY;
    else process.env.FLW_SECRET_KEY = previousKey;
    if (previousRedirect === undefined) delete process.env.FLW_REDIRECT_URL;
    else process.env.FLW_REDIRECT_URL = previousRedirect;
  }
});
