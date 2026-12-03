import { teamKeys } from "@/features/team/api/teamQueries";
import { TeamManagementPanel } from "@/features/team/components/TeamManagementPanel";
import { getUsersForTenant } from "@/lib/server/db";
import { getTenantBySlug } from "@/lib/server/tenant";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-6 text-xs text-muted-foreground">
          Loading workspace...
        </div>
      }
    >
      <TeamPageResolver params={params} />
    </Suspense>
  );
}

async function TeamPageResolver({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const activeTenant = await getTenantBySlug(tenantSlug);
  if (!activeTenant) return notFound();

  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60 * 1000 } },
  });
  await queryClient.query({
    queryKey: teamKeys.byTenant(activeTenant.id),
    queryFn: () => getUsersForTenant(activeTenant.id),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <TeamManagementPanel tenant={activeTenant} />
    </HydrationBoundary>
  );
}
