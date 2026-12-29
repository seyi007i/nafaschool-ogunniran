export type PaymentStatus =
  | "idle"
  | "loading"
  | "success"
  | "empty"
  | "error"
  | "awaiting_payment";

export interface PupilRecord {
  id: string;
  name: string;
  className: string;
  guardianName: string;
  guardianPhone: string;
  fee: number;
  installmentsAllowed: number;
}

export interface BalanceRecord {
  fee: number;
  totalPaid: number;
  installmentsUsed: number;
  outstandingBalance: number;
}

export interface PaymentState {
  status: PaymentStatus;
  pupils: PupilRecord[];
  selectedPupilId: string;
  balance: BalanceRecord | null;
  checkoutUrl: string;
  requestId: string;
  transactionId: string;
  error: string;
}

export function initialPaymentState(): PaymentState;
export function loadPupils(apiUrl: string, fetchImpl?: typeof fetch): Promise<PupilRecord[]>;
export function loadBalance(
  apiUrl: string,
  pupilId: string,
  fetchImpl?: typeof fetch,
): Promise<BalanceRecord>;
export function createPupil(
  apiUrl: string,
  pupil: {
    name: string;
    className: string;
    guardianName: string;
    guardianPhone: string;
  },
  fetchImpl?: typeof fetch,
): Promise<PupilRecord>;
export function recordCashPayment(
  apiUrl: string,
  payment: { pupilId: string; amount: number; method: "cash"; requestId: string },
  fetchImpl?: typeof fetch,
): Promise<Record<string, unknown>>;
export function startMobileMoneyCheckout(
  apiUrl: string,
  payment: { pupilId: string; amount: number; email: string; requestId: string },
  fetchImpl?: typeof fetch,
): Promise<{ checkoutUrl: string; requestId: string }>;
export function verifyMobileMoneyPayment(
  apiUrl: string,
  payment: { requestId: string; transactionId: string },
  fetchImpl?: typeof fetch,
): Promise<Record<string, unknown>>;
export function confirmMobileMoneyPayment(
  apiUrl: string,
  payment: { requestId: string; transactionId: string },
  onConfirmed: (result: Record<string, unknown>) => void,
  fetchImpl?: typeof fetch,
): Promise<Record<string, unknown>>;
