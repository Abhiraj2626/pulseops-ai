"use server";

import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { addUserToTenant } from "@/lib/server/db";
import { TenantUser, UserRole } from "@/types/tenant";
import { revalidatePath } from "next/cache";

export type InviteActionState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; user: TenantUser };

export async function InviteMemberAction(
  _prevState: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  const callerRole: UserRole = "admin";
  if (!ROLE_PERMISSIONS[callerRole].canManageTeam) {
    return {
      status: "error",
      message: "Forbidden: Only Workspace Admins can invite members.",
    };
  }
  const tenantId = String(formData.get("tenantId") ?? "").trim();
  const tenantSlug = String(formData.get("tenantSlug") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const role = String(formData.get("role") ?? "viewer") as UserRole;

  if (!name || name.length < 2) {
    return {
      status: "error",
      message: "Full name must be at least 2 characters.",
    };
  }
  if (!email.includes("@")) {
    return {
      status: "error",
      message: "Please enter a valid corporate email address.",
    };
  }
  if (!["admin", "analyst", "viewer"].includes(role)) {
    return { status: "error", message: "Invalid workspace role selected." };
  }
  debugger;
  const createdUser = addUserToTenant({ tenantId, email, name, role });
  revalidatePath(`org/${tenantSlug}/team`);
  return { status: "success", user: createdUser };
}
