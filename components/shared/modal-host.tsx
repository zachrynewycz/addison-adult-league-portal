"use client";

import { useEffect } from "react";
import { useUiStore } from "@/lib/store";
import { GameModal } from "@/components/schedule/game-modal";
import { AddTeamModal, TeamStatsModal } from "@/components/standings/team-modals";
import type { Division } from "@/lib/constants";
import type { Team } from "@/lib/types";

/** Renders whichever modal the store says is open. */
export function ModalHost({ division, teams = [] }: { division: Division; teams?: Team[] }) {
  const { modal, closeModal } = useUiStore();

  // Close any open modal when switching division or page.
  useEffect(() => closeModal, [division, closeModal]);

  if (!modal) return null;
  if (modal.kind === "game") return <GameModal key={modal.game?.id ?? "new"} game={modal.game} teams={teams} division={division} onClose={closeModal} />;
  if (modal.kind === "team") return <AddTeamModal division={division} onClose={closeModal} />;
  return <TeamStatsModal key={modal.team.id} team={modal.team} onClose={closeModal} />;
}
