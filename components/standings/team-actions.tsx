"use client";

import { useTransition } from "react";
import { deleteTeam } from "@/app/actions/standings";
import { useUiStore } from "@/lib/store";
import { DeleteIcon, PencilIcon } from "@/components/shared/icons";
import type { Team } from "@/lib/types";

export function TeamActions({ team }: { team: Team }) {
  const openModal = useUiStore((s) => s.openModal);
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm(`Remove ${team.name} from the standings? This can't be undone.`)) return;
    startTransition(async () => {
      const result = await deleteTeam(team.id);
      if (!result.ok) alert(result.error);
    });
  };

  return (
    <div className="flex justify-end gap-2">
      <button type="button" className="icon-btn" aria-label={`Edit ${team.name} stats`} onClick={() => openModal({ kind: "team-stats", team })}>
        <PencilIcon />
      </button>
      <button type="button" className="icon-btn" aria-label={`Remove ${team.name}`} disabled={pending} onClick={handleDelete}>
        <DeleteIcon />
      </button>
    </div>
  );
}
