import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { getAllTenants, getTenantBySlug } from "@/lib/server/tenant";
import { notFound } from "next/navigation";
import React from "react";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const [tenants, activeTenant] = await Promise.all([
    getAllTenants(),
    getTenantBySlug(tenantSlug),
  ]);

  if (!activeTenant) {
    return notFound();
  }
  return (
    <WorkspaceShell
      activeTenant={activeTenant}
      currentUserRole="admin"
      tenants={tenants}
    >
      <div>{children}</div>
    </WorkspaceShell>
  );
}
