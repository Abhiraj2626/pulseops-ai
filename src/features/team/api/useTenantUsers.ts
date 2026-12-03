import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { TenantUser, UserRole } from "@/types/tenant";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { teamKeys } from "./teamQueries";

export function useTenantUsers(tenantId: string) {
  return useAsyncQuery<TenantUser[]>({
    queryKey: teamKeys.byTenant(tenantId),
    queryFn: async () => {
      const res = await fetch(`/api/tenants/${tenantId}/users`);
      if (!res.ok) throw new Error("unable to load workspace member");
      return res.json();
    },
  });
}

export function useUpdateUserRole(tenantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      userId: string;
      role: UserRole;
      simulateError?: boolean;
    }) => {
      const res = await fetch(`/api/tenants/${tenantId}/users`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.Error || "Failed to update user role");
      }
      return res.json();
    },
    onMutate: async ({ userId, role }) => {
      await queryClient.cancelQueries({
        queryKey: teamKeys.byTenant(tenantId),
      });
      const previousUsers = queryClient.getQueryData<TenantUser[]>(
        teamKeys.byTenant(tenantId),
      );

      queryClient.setQueryData<TenantUser[]>(
        teamKeys.byTenant(tenantId),
        (old) =>
          old?.map((oldUSer) =>
            oldUSer.id === userId ? { ...oldUSer, role } : oldUSer,
          ),
      );
      return { previousUsers };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData<TenantUser[]>(
          teamKeys.byTenant(tenantId),
          context.previousUsers,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.byTenant(tenantId) });
    },
  });
}
