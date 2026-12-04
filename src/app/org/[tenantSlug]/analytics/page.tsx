import { TransactionsExplorer } from "@/features/analytics/components/TransactionsExplorer";
import { getTenantBySlug } from "@/lib/server/tenant";
import { generateTenantTransactions } from "@/lib/server/transactions";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default function AnalyticsPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 rounded-lg border border-border animate-pulse bg-card/40" />
      }
    >
      <AnalyticsResolver params={params} />
    </Suspense>
  );
}

async function AnalyticsResolver({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const activeTenant = await getTenantBySlug(tenantSlug);
  if (!activeTenant) return notFound();
  const initialTransaction = generateTenantTransactions(activeTenant.id, 50000);
  return (
    <TransactionsExplorer
      tenant={activeTenant}
      transactions={initialTransaction}
    />
  );
}
