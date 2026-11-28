export type UserRole = "admin" | "analyst" | "viewer";

export interface TenantUser {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: UserRole;
  lastActiveAt: string;
  monthlyTokenUsage: number;
}

export interface TenantWorkSpace {
  id: string;
  slug: string;
  name: string;
  plan: "starter" | "growth" | "enterprise";
  monthlyBudgetUsd: number;
}

export type CreateUserPayload = Omit<
  TenantUser,
  "id" | "lastActiveAt" | "monthlyTokenUsage"
>;

export type UpdateUserPayload = Partial<Pick<TenantUser, "name" | "role">>;

export type RolePermissionMap = Record<
  UserRole,
  {
    canManageTeam: boolean;
    canQueryCoPilot: boolean;
    canApproveAgentAction: boolean;
  }
>;

export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: string; retryable: boolean }
  | { status: "success"; data: T; fetchedAt: string };

export interface KnowledgeDoc {
  id: string;
  tenantId: string;
  title: string;
  uploadedBy: string;
  createdAt: string;
  processingState:
    | { status: "uploading"; progressPercent: number }
    | { status: "ready"; chunkCount: number }
    | { status: "failed"; errorReason: string };
}

export type UploadDocPayload = Omit<
  KnowledgeDoc,
  "id" | "createdAt" | "processingState"
>;
