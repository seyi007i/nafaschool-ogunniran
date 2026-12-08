export interface PupilRecord {
  id: string;
  name: string;
  className: string;
  guardianName: string;
  guardianPhone: string;
  fee: number;
  installmentsAllowed: number;
}

export interface PaymentRecord {
  id: string;
  pupilId: string;
  amount: number;
  method: string;
  requestId: string;
  recordedAt: string;
}

export interface PaymentIntentRecord {
  requestId: string;
  pupilId: string;
  amount: number;
  currency: string;
  providerReference: string;
  email: string;
}

export interface Store {
  createPupil(input: {
    name: string;
    className: string;
    guardianName: string;
    guardianPhone: string;
  }): Promise<PupilRecord>;
  listPupils(): Promise<readonly PupilRecord[]>;
  findPupil(id: string): Promise<PupilRecord | undefined>;
  findPaymentByRequestId(requestId: string): Promise<PaymentRecord | undefined>;
  createPaymentIntent(input: PaymentIntentRecord): Promise<PaymentIntentRecord>;
  findPaymentIntent(requestId: string): Promise<PaymentIntentRecord | undefined>;
  recordPayment(input: {
    pupilId: string;
    amount: number;
    method: string;
    requestId: string;
  }): Promise<PaymentRecord>;
  listPayments(pupilId: string): Promise<readonly PaymentRecord[]>;
  close(): Promise<void>;
}
