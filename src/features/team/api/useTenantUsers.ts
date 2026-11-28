import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { TenantUser, UserRole } from "@/types/tenant";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useTenantUsers(tenantId: string) {
  return useAsyncQuery<TenantUser[]>({
    queryKey: ["tenant-user", tenantId],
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
      await queryClient.cancelQueries({ queryKey: ["tenant-user", tenantId] });
      const previousUsers = queryClient.getQueryData<TenantUser[]>([
        "tenant-user",
        tenantId,
      ]);

      queryClient.setQueryData<TenantUser[]>(["tenant-user", tenantId], (old) =>
        old?.map((oldUSer) =>
          oldUSer.id === userId ? { ...oldUSer, role } : oldUSer,
        ),
      );
      return { previousUsers };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData<TenantUser[]>(
          ["tenant-user", tenantId],
          context.previousUsers,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-user", tenantId] });
    },
  });
}
