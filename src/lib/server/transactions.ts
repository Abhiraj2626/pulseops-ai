import "server-only";
import { TenantTransaction, TransactionStatus } from "@/types/transaction";

const CUSTOMERS = [
  "Razorpay",
  "Zerodha",
  "Swiggy",
  "CRED",
  "PhonePe",
  "Freshworks",
  "Postman",
  "Zoho",
];
const TIERS: TenantTransaction["planTier"][] = [
  "starter",
  "growth",
  "enterprise",
];
const STATUSES: TransactionStatus[] = [
  "settled",
  "settled",
  "settled",
  "pending",
  "flagged",
];

export function generateTenantTransactions(
  tenantId: string,
  count = 15000,
): TenantTransaction[] {
  const rows: TenantTransaction[] = [];
  for (let i = 0; i < count; i++) {
    const customer = CUSTOMERS[i % CUSTOMERS.length]!;
    const tier = TIERS[i % TIERS.length]!;
    const status = STATUSES[i % STATUSES.length]!;
    rows.push({
      id: `txn_${tenantId}_${100000 + i}`,
      tenantId,
      customerName: `${customer} Division #${(i % 50) + 1}`,
      planTier: tier,
      amountUsd: ((i * 137) % 9500) + 250,
      status,
      createdAt: new Date(Date.now() - i * 60_000).toISOString(),
    });
  }
  return rows;
}
