import "server-only";
import type { TenantWorkSpace } from "@/types/tenant";

const WORKSPACES: TenantWorkSpace[] = [
  {
    id: "org_acme",
    slug: "acme-corp",
    name: "Acme Corp",
    plan: "enterprise",
    monthlyBudgetUsd: 5000,
  },
  {
    id: "org_globex",
    slug: "globex-inc",
    name: "Globex Inc.",
    plan: "growth",
    monthlyBudgetUsd: 1500,
  },
];

export async function getAllTenants(): Promise<TenantWorkSpace[]> {
  return WORKSPACES;
}

export async function getTenantBySlug(
  slug: string,
): Promise<TenantWorkSpace | null> {
  return WORKSPACES.find((tenant) => tenant.slug === slug) ?? null;
}
