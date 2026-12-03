import "server-only";
import { TenantUser, UserRole } from "@/types/tenant";

const INITIAL_USERS: Record<string, TenantUser[]> = {
  org_acme: [
    {
      id: "u_1",
      tenantId: "org_acme",
      name: "Abhishek Kumar",
      email: "abhishek@acme.io",
      role: "admin",
      lastActiveAt: "2 mins ago",
      monthlyTokenUsage: 14200,
    },
    {
      id: "u_2",
      tenantId: "org_acme",
      name: "Priya Sharma",
      email: "priya@acme.io",
      role: "analyst",
      lastActiveAt: "1 hour ago",
      monthlyTokenUsage: 8900,
    },
  ],
  org_globex: [
    {
      id: "u_4",
      tenantId: "org_globex",
      name: "Neha Nair",
      email: "neha@globex.com",
      role: "admin",
      lastActiveAt: "5 mins ago",
      monthlyTokenUsage: 31500,
    },
  ],
};

const globalForDb = globalThis as unknown as {
  __PULSEOPS_USERS__?: Record<string, TenantUser[]>;
};

const SERVER_USERS =
  globalForDb.__PULSEOPS_USERS__ ??
  (globalForDb.__PULSEOPS_USERS__ = INITIAL_USERS);

export function getUsersForTenant(tenantId: string): TenantUser[] {
  return SERVER_USERS[tenantId] ?? [];
}

export function addUserToTenant(input: {
  tenantId: string;
  email: string;
  name: string;
  role: UserRole;
}): TenantUser {
  const newUser: TenantUser = {
    email: input.email,
    id: `u_${Date.now()}`,
    lastActiveAt: "Just Now",
    name: input.name,
    role: input.role,
    tenantId: input.tenantId,
    monthlyTokenUsage: 0,
  };

  if (!SERVER_USERS[input.tenantId]) {
    SERVER_USERS[input.tenantId] = [];
  }
  SERVER_USERS[input.tenantId]!.push(newUser);
  return newUser;
}

export function updateUserRoleInDb(
  tenantId: string,
  userID: string,
  role: UserRole,
): TenantUser | null {
  const target = SERVER_USERS[tenantId]?.find((u) => u.id === userID);
  if (!target) return null;
  target.role = role;
  return target;
}
