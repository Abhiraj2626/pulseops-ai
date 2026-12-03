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

export default async function TeamPage({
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
