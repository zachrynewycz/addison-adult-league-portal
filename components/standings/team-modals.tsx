"use client";

import { useState, useTransition, type FormEvent } from "react";
import { addTeam, updateTeamStats } from "@/app/actions/standings";
import { Modal, FormError, ModalFooter } from "@/components/shared/modal";
import type { Division } from "@/lib/constants";
import type { ActionResult, Team } from "@/lib/types";

function useSubmit(action: (form: FormData) => Promise<ActionResult>, onDone: () => void) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await action(form);
      if (result.ok) onDone();
      else setError(result.error);
    });
  };
  return { error, pending, onSubmit };
}

export function AddTeamModal({ division, onClose }: { division: Division; onClose: () => void }) {
  const { error, pending, onSubmit } = useSubmit(addTeam, onClose);
  return (
    <Modal title="Add team" subtitle={`Division ${division}`} onClose={onClose}>
      <form onSubmit={onSubmit}>
        <input type="hidden" name="division" value={division} />
        <label htmlFor="name" className="field-label">
          Team name
        </label>
        <input id="name" name="name" required maxLength={40} autoComplete="off" className="field" />
        <FormError message={error} />
        <ModalFooter pending={pending} submitLabel="Add team" onCancel={onClose} />
      </form>
    </Modal>
  );
}

const STAT_FIELDS = [
  { name: "wins", label: "Wins" },
  { name: "losses", label: "Losses" },
  { name: "otLosses", label: "OT losses" },
  { name: "goalsFor", label: "Goals for" },
  { name: "goalsAgainst", label: "Goals against" },
] as const;

export function TeamStatsModal({ team, onClose }: { team: Team; onClose: () => void }) {
  const { error, pending, onSubmit } = useSubmit((form) => updateTeamStats(team.id, form), onClose);
  return (
    <Modal title={`Edit ${team.name}`} subtitle="Games played and points are calculated for you" onClose={onClose}>
      <form onSubmit={onSubmit}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {STAT_FIELDS.map(({ name, label }) => (
            <div key={name}>
              <label htmlFor={name} className="field-label">
                {label}
              </label>
              <input
                id={name}
                name={name}
                type="number"
                inputMode="numeric"
                min={0}
                max={999}
                required
                defaultValue={team[name]}
                className="field text-center text-lg font-semibold tabular-nums"
              />
            </div>
          ))}
        </div>
        <FormError message={error} />
        <ModalFooter pending={pending} submitLabel="Save changes" onCancel={onClose} />
      </form>
    </Modal>
  );
}
