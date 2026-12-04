"use client";
import React, { useState } from "react";

import {
  Bot,
  LayoutDashboard,
  Users,
  FileText,
  ShieldAlert,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

import type { TenantWorkSpace, UserRole } from "@/types/tenant";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface WorkspaceShellProps {
  tenants: TenantWorkSpace[];
  activeTenant: TenantWorkSpace;
  currentUserRole: UserRole;
  children: React.ReactNode;
}

export function WorkspaceShell({
  tenants,
  activeTenant,
  currentUserRole,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const { isCopilotOpen, toogleCopilot } = useWorkspaceStore();

  const handleTenantUpdate = (newSlug: string) => {
    router.push(`/org/${newSlug}/team`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="h-14 border-b border-border px-4 flex items-center justify-between bg-background/95 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
            P
          </div>
          <span className="font-semibold tracking-tight text-sm">
            PulseOps AI
          </span>
          <span className="text-muted-foreground">/</span>

          <Select value={activeTenant.slug} onValueChange={handleTenantUpdate}>
            <SelectTrigger className="w-[210px] h-8 text-xs">
              <SelectValue placeholder="Select organization" />
            </SelectTrigger>
            <SelectContent>
              {tenants.map((t) => (
                <SelectItem key={t.id} value={t.slug} className="text-xs">
                  {t.name} ({t.plan.toUpperCase()})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <RoleBadge role={currentUserRole} />
          <Button
            size="sm"
            variant={isCopilotOpen ? "secondary" : "default"}
            onClick={() => toogleCopilot()}
            className="gap-1.5 text-xs"
          >
            {isCopilotOpen ? (
              <PanelRightClose className="w-3.5 h-3.5" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5" />
            )}
            {isCopilotOpen ? "Hide Copilot" : "Ask Copilot"}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 border-r border-border p-3 md-flex flex-col gap-1 bg-card/40">
          <NavItem
            icon={<LayoutDashboard className="w-4 h-4" />}
            label="Revenue & KPIs"
            path={`/org/${activeTenant.slug}/analytics`}
          />
          <NavItem
            icon={<Users className="w-4 h-4" />}
            label="Team & RBAC"
            path={`/org/${activeTenant.slug}/team`}
          />
          <NavItem
            icon={<FileText className="w-4 h-4" />}
            label="RAG Knowledge Base"
            path={`/org/${activeTenant.slug}/team1`}
          />
          <NavItem
            icon={<ShieldAlert className="w-4 h-4" />}
            label="AI Audit & FinOps"
            path={`/org/${activeTenant.slug}/team2`}
          />
        </aside>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>

        {isCopilotOpen && (
          <aside className="w-96 border-l border-border p-4 bg-card/30 flex flex-col justify-between">
            <div>
              <div className="flex item-center gap-2 pb-3 border-b border-border">
                <Bot className="w-4 h-4 text-primary" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Tenant AI Copilot
                </span>
              </div>
              <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground leading-relaxed">
                Context locked to
                <span className="text-forground font-medium">
                  {activeTenant.name}
                </span>
                In Week 6
              </div>
            </div>

            <div className="pt-3 border-t border-border">
              <input
                placeholder="AI will unlock latter"
                disabled
                className="w-full bg-muted/40 border border-border rounded-mg px-3 py-2 text-xs text-muted-foreground cursor-not-allowed"
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function NavItem({
  icon,
  label,
  path,
}: {
  icon: React.ReactNode;
  label: string;
  path: string;
}) {
  const pathName = usePathname();
  const isActive = path === pathName;
  return (
    <Link
      href={path}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-mg text-xs font-medium transition text-left",
        isActive
          ? "bg-secondary text-secondary-foreground shadow-xs"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
      )}
    >
      {icon}
      {label}
    </Link>
  );
}
