import { TenantUser } from "@/types/tenant";

export const teamKeys = {
  all: ["tenant-user"],
  byTenant: (tenantId: string) => ["tenant-user", tenantId] as const,
};

export async function fetchTenantsUserClient(
  tenantId: string,
): Promise<TenantUser[]> {
  const res = await fetch(`/api/tenants/${tenantId}/users`);
  if (!res.ok) throw new Error("unable to load workspace user");
  return res.json();
}
