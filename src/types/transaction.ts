export type TransactionStatus = "settled" | "pending" | "flagged";

export interface TenantTransaction {
  id: string;
  tenantId: string;
  customerName: string;
  planTier: "starter" | "growth" | "enterprise";
  amountUsd: number;
  status: TransactionStatus;
  createdAt: string;
}
