"use-client";

import { useActionState, useState } from "react";
import { UserPlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InviteMemberAction,
  InviteActionState,
} from "@/features/team/actions/inviteMemberAction";
import { TenantWorkSpace } from "@/types/tenant";
import { teamKeys } from "@/features/team/api/teamQueries";

const INITIAL_STATE: InviteActionState = { status: "idle" };

export function InviteMemberDialog({ tenant }: { tenant: TenantWorkSpace }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="sm"
        className="gap-1.5 text-xs"
        onClick={() => setOpen(true)}
      >
        <UserPlus className="w-3.5 h-3.5" />
        Invite Member
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        {/* Mounting InviteForm only when open guarantees fresh state every time! */}
        {open && (
          <InviteFormContent tenant={tenant} onSuccess={() => setOpen(false)} />
        )}
      </Dialog>
    </>
  );
}

function InviteFormContent({
  tenant,
  onSuccess,
}: {
  tenant: TenantWorkSpace;
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();

  const [state, formAction, isPending] = useActionState(
    async (prevState: InviteActionState, formData: FormData) => {
      const result = await InviteMemberAction(prevState, formData);
      if (result.status === "success") {
        await queryClient.invalidateQueries({
          queryKey: teamKeys.byTenant(tenant.id),
        });
        onSuccess(); // Closes dialog once right after action succeeds!
      }
      return result;
    },
    INITIAL_STATE,
  );

  return (
    <DialogContent className="sm:max-w-[420px]">
      <DialogHeader>
        <DialogTitle>Invite to {tenant.name}</DialogTitle>
        <DialogDescription className="text-xs">
          Executed via Next.js Server Action with server-side RBAC verification.
        </DialogDescription>
      </DialogHeader>

      <form action={formAction} className="space-y-4 mt-2">
        <input type="hidden" name="tenantId" value={tenant.id} />
        <input type="hidden" name="tenantSlug" value={tenant.slug} />

        <div className="space-y-1.5">
          <label className="text-xs font-medium">Full Name</label>
          <input
            name="name"
            required
            placeholder="e.g., Ananya Kulkarni"
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium">Work Email</label>
          <input
            name="email"
            type="email"
            required
            placeholder="ananya@acme.io"
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium">Workspace Role</label>
          <select
            name="role"
            defaultValue="analyst"
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-xs"
          >
            <option value="admin">Workspace Admin</option>
            <option value="analyst">Data Analyst</option>
            <option value="viewer">Read-Only Viewer</option>
          </select>
        </div>

        {state.status === "error" && (
          <p className="text-xs text-destructive bg-destructive/10 p-2.5 rounded-md border border-destructive/30">
            {state.message}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={onSuccess}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? "Inviting..." : "Send Invite"}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
