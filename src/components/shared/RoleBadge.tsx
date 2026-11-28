import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/tenant";

const ROLE_STYLES: Record<UserRole, string> = {
  admin: "bg-primary/15 text-primary border-primary/30",
  analyst: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  viewer: "bg-muted text-muted-foreground border-border",
};

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Workspace Admin",
  analyst: "Data Analyst",
  viewer: "Read-Only Viewer",
};

export function RoleBadge({
  role,
  className,
}: {
  role: UserRole;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", ROLE_STYLES[role], className)}
    >
      {ROLE_LABELS[role]}
    </Badge>
  );
}
