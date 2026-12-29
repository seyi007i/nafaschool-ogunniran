import assert from "node:assert/strict";
import test from "node:test";
import { getOutstandingBalance } from "../dist/fees.js";

function withD(value, callback) {
  const previousD = process.env.D;
  if (value === undefined) delete process.env.D;
  else process.env.D = value;

  try {
    callback();
  } finally {
    if (previousD === undefined) {
      delete process.env.D;
    } else {
      process.env.D = previousD;
    }
  }
}

test("requires D to be set", () => {
  withD(undefined, () => {
    assert.throws(() => getOutstandingBalance([]), /D must be set/);
  });
});

test("returns zero when a pupil has overpaid", () => {
  withD("2", () => {
    assert.equal(getOutstandingBalance([60_000]), 0);
  });
});

test("rejects negative payment values", () => {
  withD("2", () => {
    assert.throws(() => getOutstandingBalance([-1]), /non-negative safe integers/);
  });
});

test("returns zero when payments exactly cover the fee", () => {
  withD("2", () => {
    assert.equal(getOutstandingBalance([55_000]), 0);
  });
});

test("returns the full fee when there are no payments", () => {
  withD("2", () => {
    assert.equal(getOutstandingBalance([]), 55_000);
  });
});
