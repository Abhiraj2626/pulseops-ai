"use client";

import { useState } from "react";
import {
  useTenantUsers,
  useUpdateUserRole,
} from "@/features/team/api/useTenantUsers";
import { TenantWorkSpace, UserRole } from "@/types/tenant";
import { AsyncBoundry } from "@/components/shared/AsyncBoundry";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { InviteMemberDialog } from "@/features/team/components/InviteMemberDialog";
export const TeamManagementPanel = ({
  tenant,
}: {
  tenant: TenantWorkSpace;
}) => {
  // 2. Local toggle to test Optimistic UI Rollback on server error
  const [simulateError, setsimulateError] = useState(false);

  // 3. Fetch & cache tenant users via TanStack Query
  const { asyncState, refetch, isFetching } = useTenantUsers(tenant.id);

  const updateUserRole = useUpdateUserRole(tenant.id);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">
              {tenant.name}-Workspace Overview
            </h1>
            {isFetching && (
              <span className="text-[11px] text-primary animate-pulse">
                Syncing...
              </span>
            )}
            <InviteMemberDialog tenant={tenant} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Monthly AI Budget {tenant.monthlyBudgetUsd.toLocaleString()} .Plan{" "}
            {tenant.plan.toUpperCase()}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs bg-card border border-border px-3 py-2 rounded-md cursor-pointer select-none">
          <input
            type="checkbox"
            checked={simulateError}
            onChange={(e) => setsimulateError(e.target.checked ? true : false)}
            className="rounded border-border accent-destructive"
          />
          <span
            className={
              simulateError
                ? "text-destructive font-medium"
                : "text-muted-foreground"
            }
          >
            Simulate 500 API Failure
          </span>
        </label>
      </div>
      {updateUserRole.isError && (
        <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-xs text-destructive">
          Rollback triggered: {updateUserRole.error.message}
        </div>
      )}
      <AsyncBoundry state={asyncState} onRetry={() => refetch()}>
        {(users) => (
          <div className="border border-border rounded-lg divide-y divide-border bg-card">
            {users.map((user) => (
              <div
                key={user.id}
                className="p-4 flex items-center justify-between text-sm"
              >
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>

                <div className="text-xs text-muted-foreground">
                  {user.monthlyTokenUsage.toLocaleString()} tokens . {user.role}
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    value={user.role}
                    onValueChange={(newRole: UserRole) =>
                      updateUserRole.mutate({
                        userId: user.id,
                        role: newRole,
                        simulateError,
                      })
                    }
                  >
                    <SelectTrigger className="w-[150px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin" className="text-xs">
                        Workspace Admin
                      </SelectItem>
                      <SelectItem value="analyst" className="text-xs">
                        Data Analyst
                      </SelectItem>
                      <SelectItem value="viewer" className="text-xs">
                        Read-Only Viewer
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        )}
      </AsyncBoundry>
    </div>
  );
};
