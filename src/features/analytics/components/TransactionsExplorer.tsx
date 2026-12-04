"use client";

import { TenantWorkSpace } from "@/types/tenant";
import { TenantTransaction } from "@/types/transaction";
import { useDeferredValue, useMemo, useState } from "react";

export function TransactionsExplorer({
  tenant,
  transactions,
}: {
  tenant: TenantWorkSpace;
  transactions: TenantTransaction[];
}) {
  const [query, setQuery] = useState("");
  const defferedQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = defferedQuery.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (t) =>
        t.customerName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q),
    );
  }, [transactions, defferedQuery]);
  const isStale = query !== defferedQuery;
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {tenant.name} — Revenue & Transactions
          </h1>
          <p className="text-xs text-muted-foreground">
            Showing {Math.min(filtered.length, 1500).toLocaleString()} of{" "}
            {filtered.length.toLocaleString()} matching records
          </p>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter 15,000 transactions (e.g., Razorpay, flagged)..."
          className="w-full sm:w-80 bg-card border border-border rounded-md px-3 py-2 text-xs"
        />
      </div>

      {/* Subtle opacity transition while React computes background filter */}
      <div
        className={`border border-border rounded-lg overflow-hidden bg-card transition-opacity ${
          isStale ? "opacity-60" : "opacity-100"
        }`}
      >
        <div className="max-h-[520px] overflow-y-auto divide-y divide-border">
          {filtered.slice(0, 1500).map((txn) => (
            <div
              key={txn.id}
              className="px-4 py-2.5 flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-mono text-muted-foreground mr-3">
                  {txn.id}
                </span>
                <span className="font-medium">{txn.customerName}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="uppercase text-[11px] text-muted-foreground">
                  {txn.planTier}
                </span>
                <span className="font-mono font-medium">
                  ${txn.amountUsd.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
