"use client";

import { useTransition } from "react";
import { deleteGame } from "@/app/actions/schedule";
import { useUiStore } from "@/lib/store";
import { DeleteIcon, PencilIcon } from "@/components/shared/icons";
import type { Game } from "@/lib/types";

export function GameActions({ game }: { game: Game }) {
  const openModal = useUiStore((s) => s.openModal);
  const [pending, startTransition] = useTransition();
  const label = `${game.homeTeam} vs ${game.awayTeam}`;

  const handleDelete = () => {
    if (!confirm(`Delete ${label}? This can't be undone.`)) return;
    startTransition(async () => {
      const result = await deleteGame(game.id);
      if (!result.ok) alert(result.error);
    });
  };

  return (
    <div className="flex justify-end gap-2">
      <button type="button" className="icon-btn" aria-label={`Edit ${label}`} onClick={() => openModal({ kind: "game", game })}>
        <PencilIcon />
      </button>
      <button type="button" className="icon-btn" aria-label={`Delete ${label}`} disabled={pending} onClick={handleDelete}>
        <DeleteIcon />
      </button>
    </div>
  );
}
