import { create } from "zustand";

interface WorkspaceUIState {
  activeTenantId: string;
  isCopilotOpen: boolean;
  setActiveTenantId: (tenantId: string) => void;
  toogleCopilot: () => void;
}

export const useWorkspaceStore = create<WorkspaceUIState>((set) => ({
  activeTenantId: "org_acme",
  isCopilotOpen: true,
  setActiveTenantId: (tenantId) => set({ activeTenantId: tenantId }),
  toogleCopilot: () =>
    set((state) => ({ isCopilotOpen: !state.isCopilotOpen })),
}));
