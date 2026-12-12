import { create } from "zustand";
import type { Game, Team } from "./types";

export type OpenModal = { kind: "game"; game?: Game } | { kind: "team" } | { kind: "team-stats"; team: Team } | null;

interface UiState {
  modal: OpenModal;
  openModal: (modal: Exclude<OpenModal, null>) => void;
  closeModal: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

/** Client-only UI state. The selected division lives in the URL (?division=), not here. */
export const useUiStore = create<UiState>()((set) => ({
  modal: null,
  openModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),
  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen }),
}));
