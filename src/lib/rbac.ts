import {
  AsyncState,
  RolePermissionMap,
  TenantUser,
  TenantWorkSpace,
  UserRole,
} from "@/types/tenant";

export const ROLE_PERMISSIONS: RolePermissionMap = {
  admin: {
    canApproveAgentAction: true,
    canManageTeam: true,
    canQueryCoPilot: true,
  },
  analyst: {
    canManageTeam: false,
    canQueryCoPilot: true,
    canApproveAgentAction: false,
  },
  viewer: {
    canManageTeam: false,
    canApproveAgentAction: false,
    canQueryCoPilot: false,
  },
};

export function canApproveAIAction(role: UserRole): boolean {
  return ROLE_PERMISSIONS[role].canApproveAgentAction;
}

export function getUserSummaryText(state: AsyncState<TenantUser[]>): string {
  switch (state.status) {
    case "idle":
      return "Waiting to load workspace numbers...";
    case "loading":
      return "Fetching tenant directory...";
    case "error":
      return `Error: ${state.error} (${state.retryable ? "Retry Available" : "Contact Support"})`;
    case "success":
      return `Loaded ${state.data.length} members at ${state.fetchedAt}`;
  }
}
