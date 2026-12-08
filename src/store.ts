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
  recordPayment(input: {
    pupilId: string;
    amount: number;
    method: string;
    requestId: string;
  }): Promise<PaymentRecord>;
  listPayments(pupilId: string): Promise<readonly PaymentRecord[]>;
  close(): Promise<void>;
}
