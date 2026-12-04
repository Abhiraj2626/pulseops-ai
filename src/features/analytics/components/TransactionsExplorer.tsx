"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TenantWorkSpace } from "@/types/tenant";
import { TenantTransaction, TransactionStatus } from "@/types/transaction";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useDeferredValue, useMemo, useRef, useState } from "react";

const STATUS_BADGE_STYLES: Record<TransactionStatus, string> = {
  flagged: "bg-destructive/15 text-destructive border border-destructive/30",
  pending: "bg-amber-500/15 text-amber-500 border border-amber-500/30",
  settled: "bg-emerald-500/30 text-emerald-500 border border-emerald-500/30",
};

export function TransactionsExplorer({
  tenant,
  transactions,
}: {
  tenant: TenantWorkSpace;
  transactions: TenantTransaction[];
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | TransactionStatus>("all");
  const defferedQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = defferedQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesStatus = status === "all" || t.status === status;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        t.customerName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });
  }, [transactions, defferedQuery, status]);

  const parentRef = useRef<HTMLDivElement>(null);
  const isStale = query !== defferedQuery;

  const rowVirtulizer = useVirtualizer({
    getScrollElement: () => parentRef.current,
    count: filtered.length,
    estimateSize: () => 44,
    overscan: 6,
  });

  const virtualItems = rowVirtulizer.getVirtualItems();

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {tenant.name} — Revenue & Transactions
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Matching Records:
            <span>{filtered.length}</span>
            Dom Nodes mounted:
            <span>{virtualItems.length}</span>
          </p>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter 15,000 transactions (e.g., Razorpay, flagged)..."
          className="w-full sm:w-80 bg-card border border-border rounded-md px-3 py-2 text-xs"
        />
      </div>

      <div className="flex items-center gap-2">
        {(["all", "settled", "flagged", "pending"] as const).map((st) => {
          return (
            <Button
              onClick={() => setStatus(st)}
              key={st}
              size="sm"
              variant={status === st ? "default" : "outline"}
              className="h-7 text-xs capitalize"
            >
              {st}
            </Button>
          );
        })}
      </div>

      {/* Subtle opacity transition while React computes background filter */}
      <div
        className={`border border-border rounded-lg overflow-hidden bg-card transition-opacity ${
          isStale ? "opacity-60" : "opacity-100"
        }`}
      >
        <div className="grid grid-cols-12 px-4 py-2.5 bg-muted/50 border-border border-b text-[11px] font-semibold uppercase">
          <div className="col-span-3">Transaction ID</div>
          <div className="col-span-4">Enterprise Customer</div>
          <div className="col-span-2">Plan Tier</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Amount</div>
        </div>
        <div ref={parentRef} className="h-[520px] overflow-y-auto relative">
          <div
            style={{
              height: `${rowVirtulizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          ></div>
          {virtualItems.map((virtualRow) => {
            const txn = filtered[virtualRow.index]!;
            return (
              <div
                key={txn.id}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                className="grid grid-cols-12 items-center px-4 border-b border-border/60 text-xs hover:bg-muted/30 transition-colors"
              >
                <div className="col-span-3">{txn.id}</div>
                <div className="col-span-4">{txn.customerName}</div>
                <div className="col-span-2">{txn.planTier}</div>
                <div className="col-span-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] capitalize",
                      STATUS_BADGE_STYLES[txn.status],
                    )}
                  >
                    {txn.status}
                  </Badge>
                </div>
                <div className="col-span-1">
                  ${txn.amountUsd.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
