export function initialPaymentState() {
  return {
    status: "idle",
    pupils: [],
    selectedPupilId: "",
    balance: null,
    checkoutUrl: "",
    requestId: "",
    transactionId: "",
    error: "",
  };
}

async function readJson(response) {
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }
  if (!response.ok) {
    throw new Error(result?.error || `Request failed (${response.status}).`);
  }
  return result;
}

export async function loadPupils(apiUrl, fetchImpl = fetch) {
  const response = await fetchImpl(`${apiUrl}/pupils`);
  const result = await readJson(response);
  if (!Array.isArray(result.pupils)) {
    throw new Error("The server returned an invalid pupil list.");
  }
  return result.pupils;
}

export async function loadBalance(apiUrl, pupilId, fetchImpl = fetch) {
  const response = await fetchImpl(`${apiUrl}/pupils/${encodeURIComponent(pupilId)}/balance`);
  return readJson(response);
}

export async function createPupil(apiUrl, pupil, fetchImpl = fetch) {
  const response = await fetchImpl(`${apiUrl}/pupils`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pupil),
  });
  const result = await readJson(response);
  if (!result.pupil || typeof result.pupil.id !== "string") {
    throw new Error("The server returned an invalid pupil record.");
  }
  return result.pupil;
}

export async function recordCashPayment(apiUrl, payment, fetchImpl = fetch) {
  const response = await fetchImpl(`${apiUrl}/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payment),
  });
  return readJson(response);
}

export async function startMobileMoneyCheckout(apiUrl, payment, fetchImpl = fetch) {
  const response = await fetchImpl(`${apiUrl}/mobile-money/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payment),
  });
  return readJson(response);
}

export async function verifyMobileMoneyPayment(apiUrl, payment, fetchImpl = fetch) {
  const response = await fetchImpl(`${apiUrl}/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payment),
  });
  return readJson(response);
}

export async function confirmMobileMoneyPayment(
  apiUrl,
  payment,
  onConfirmed,
  fetchImpl = fetch,
) {
  const result = await verifyMobileMoneyPayment(apiUrl, payment, fetchImpl);
  onConfirmed(result);
  return result;
}
