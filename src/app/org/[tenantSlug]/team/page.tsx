import { TeamManagementPanel } from "@/features/team/components/TeamManagementPanel";
import { getTenantBySlug } from "@/lib/server/tenant";
import { notFound } from "next/navigation";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const activeTenant = await getTenantBySlug(tenantSlug);
  if (!activeTenant) return notFound();
  return <TeamManagementPanel tenant={activeTenant} />;
}
