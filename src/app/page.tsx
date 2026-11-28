"use client";

import { useState } from "react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { AsyncBoundry } from "@/components/shared/AsyncBoundry";
import type {
  AsyncState,
  TenantUser,
  TenantWorkSpace,
  UserRole,
} from "@/types/tenant";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import {
  useTenantUsers,
  useUpdateUserRole,
} from "@/features/team/api/useTenantUsers";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MOCK_TENANTS: TenantWorkSpace[] = [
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

export default function Home() {
  const { activeTenantId, setActiveTenantId } = useWorkspaceStore();
  const activeTenant =
    MOCK_TENANTS.find((t) => t.id == activeTenantId) ?? MOCK_TENANTS[0]!;

  // 2. Local toggle to test Optimistic UI Rollback on server error
  const [simulateError, setSimulateError] = useState(false);

  // 3. Fetch & cache tenant users via TanStack Query
  const { asyncState, refetch, isFetching } = useTenantUsers(activeTenant.id);

  // 4. Mutation hook for optimistic role updates
  const updateUserRole = useUpdateUserRole(activeTenant.id);
  return (
    <WorkspaceShell
      activeTenant={activeTenant}
      tenants={MOCK_TENANTS}
      currentUserRole="admin"
      onTenantChange={setActiveTenantId}
    >
      <div className="max-w-4xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {activeTenant.name}-Workspace Overview
              </h1>
              {isFetching && (
                <span className="text-[11px] text-primary animate-pulse">
                  Syncing...
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Monthly AI Budget {activeTenant.monthlyBudgetUsd.toLocaleString()}{" "}
              .Plan {activeTenant.plan.toUpperCase()}
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs bg-card border border-border px-3 py-2 rounded-md cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError((prev) => !prev)}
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
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {user.monthlyTokenUsage.toLocaleString()} tokens .{" "}
                    {user.role}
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
    </WorkspaceShell>
  );
}
