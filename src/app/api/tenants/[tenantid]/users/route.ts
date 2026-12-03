import { NextResponse } from "next/server";
import type { UserRole } from "@/types/tenant";
import { getUsersForTenant, updateUserRoleInDb } from "@/lib/server/db";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ tenantid: string }> },
) {
  const { tenantid } = await params;
  await sleep(700);
  return NextResponse.json(getUsersForTenant(tenantid));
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

  return NextResponse.json(updateUserRoleInDb(tenantid, userId, role));
}
