"use client";

import { PlusIcon } from "@/components/shared/icons";
import { useTransition } from "react";
import { resetStandings } from "@/app/actions/standings";
import { useUiStore } from "@/lib/store";
import { MAX_TEAMS_PER_DIVISION, type Division } from "@/lib/constants";

export function StandingsToolbar({ division, teamCount }: { division: Division; teamCount: number }) {
  const openModal = useUiStore((s) => s.openModal);
  const [pending, startTransition] = useTransition();
  const full = teamCount >= MAX_TEAMS_PER_DIVISION;

  const handleReset = () => {
    if (!confirm(`Reset every team in Division ${division} to zero? Teams are kept; all stats are cleared.`)) return;
    startTransition(async () => {
      const result = await resetStandings(division);
      if (!result.ok) alert(result.error);
    });
  };

  return (
    <>
      <button type="button" className="btn-secondary" disabled={pending} onClick={handleReset}>
        {pending ? "Resetting…" : "Reset standings"}
      </button>
      <button
        type="button"
        className="btn-primary"
        disabled={full}
        title={full ? `Demo limit: ${MAX_TEAMS_PER_DIVISION} teams per division` : undefined}
        onClick={() => openModal({ kind: "team" })}
      >
        Add team
        <PlusIcon />
      </button>
    </>
  );
}
