"use client";

import { PlusIcon } from "@/components/shared/icons";
import { useTransition } from "react";
import { clearSchedule } from "@/app/actions/schedule";
import { useUiStore } from "@/lib/store";
import { MAX_GAMES_PER_DIVISION, type Division } from "@/lib/constants";

export function ScheduleToolbar({ division, gameCount }: { division: Division; gameCount: number }) {
  const openModal = useUiStore((s) => s.openModal);
  const [pending, startTransition] = useTransition();
  const full = gameCount >= MAX_GAMES_PER_DIVISION;

  const handleDeleteAll = () => {
    if (prompt(`This deletes every game in Division ${division}. Type DELETE to continue.`) !== "DELETE") return;
    startTransition(async () => {
      const result = await clearSchedule(division);
      if (!result.ok) alert(result.error);
    });
  };

  return (
    <>
      <button type="button" className="btn-secondary" disabled={pending} onClick={handleDeleteAll}>
        {pending ? "Deleting…" : "Delete all"}
      </button>
      <button
        type="button"
        className="btn-primary"
        disabled={full}
        title={full ? `Demo limit: ${MAX_GAMES_PER_DIVISION} games per division` : undefined}
        onClick={() => openModal({ kind: "game" })}
      >
        Create game
        <PlusIcon />
      </button>
    </>
  );
}
