import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { getAllTenants, getTenantBySlug } from "@/lib/server/tenant";
import { notFound } from "next/navigation";
import React, { Suspense } from "react";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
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
      <TenantLayoutResolver params={params}>{children}</TenantLayoutResolver>
    </Suspense>
  );
}

async function TenantLayoutResolver({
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
