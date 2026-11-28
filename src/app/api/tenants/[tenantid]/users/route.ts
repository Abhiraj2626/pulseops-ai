import { NextResponse } from "next/server";
import type { TenantUser, UserRole } from "@/types/tenant";

const DB_USERS: Record<string, TenantUser[]> = {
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
    {
      id: "u_3",
      tenantId: "org_acme",
      name: "Rohan Verma",
      email: "rohan@acme.io",
      role: "viewer",
      lastActiveAt: "1 day ago",
      monthlyTokenUsage: 1200,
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
    {
      id: "u_5",
      tenantId: "org_globex",
      name: "Vikram Rao",
      email: "vikram@globex.com",
      role: "analyst",
      lastActiveAt: "3 hours ago",
      monthlyTokenUsage: 19400,
    },
  ],
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ tenantid: string }> },
) {
  const { tenantid } = await params;
  await sleep(700);
  return NextResponse.json(DB_USERS[tenantid] ?? []);
}

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ tenantid: string }> },
) {
  const { tenantid } = await params;
  const { userId, role, simulateError } = (await _req.json()) as {
    userId: string;
    role: UserRole;
    simulateError?: boolean;
  };
  await sleep(900);
  if (simulateError) {
    return NextResponse.json(
      { error: "Simulated 500 server error" },
      { status: 500 },
    );
  }

  const users = DB_USERS[tenantid];
  if (!users)
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  const target = users.find((u) => u.id === userId);
  if (!target)
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  target.role = role;
  return NextResponse.json(target);
}
