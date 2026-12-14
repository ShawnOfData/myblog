import { create } from "zustand";
import type { RoleTrackKey } from "@/data/profile";

interface RoleLensState {
  activeRole: RoleTrackKey;
  searchOpen: boolean;
  setActiveRole: (role: RoleTrackKey) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useRoleStore = create<RoleLensState>((set) => ({
  activeRole: "ai_python",
  searchOpen: false,
  setActiveRole: (role) => set({ activeRole: role }),
  setSearchOpen: (open) => set({ searchOpen: open }),
}));
