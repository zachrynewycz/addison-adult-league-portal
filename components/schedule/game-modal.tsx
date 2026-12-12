"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { createGame, updateGame } from "@/app/actions/schedule";
import { Modal, FormError, ModalFooter } from "@/components/shared/modal";
import { TeamBadge } from "@/components/shared/team-badge";
import { ChevronDownIcon } from "@/components/shared/icons";
import { GAME_STATUSES, GAME_STATUS_LABELS, RINKS, type Division, type GameStatus } from "@/lib/constants";
import { toLeagueInputs } from "@/lib/dates";
import type { Game, Team } from "@/lib/types";

interface Props {
  game?: Game;
  teams: Team[];
  division: Division;
  onClose: () => void;
}

function TeamSelect({ name, label, value, teams, onChange }: { name: string; label: string; value: string; teams: Team[]; onChange: (v: string) => void }) {
  return (
    <div className="col-span-2 sm:col-span-1">
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <div className="relative">
        {value && (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
            <TeamBadge name={value} size="sm" />
          </span>
        )}
        <select
          id={name}
          name={name}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`field appearance-none pr-9 ${value ? "pl-12" : ""}`}
        >
          <option value="" disabled>
            Select team
          </option>
          {teams.map((t) => (
            <option key={t.id} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-400" />
      </div>
    </div>
  );
}

export function GameModal({ game, teams, division, onClose }: Props) {
  const [home, setHome] = useState(game?.homeTeam ?? "");
  const [away, setAway] = useState(game?.awayTeam ?? "");
  const [status, setStatus] = useState<GameStatus>(game?.status ?? "scheduled");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const initial = game ? toLeagueInputs(game.startsAt) : { date: "", time: "" };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = game ? await updateGame(game.id, form) : await createGame(form);
      if (result.ok) onClose();
      else setError(result.error);
    });
  };

  return (
    <Modal title={game ? "Edit game" : "Create game"} subtitle={`Division ${division}`} onClose={onClose}>
      {teams.length < 2 ? (
        <p className="text-sm text-neutral-600">
          Add at least two teams to Division {division} before scheduling games.{" "}
          <Link href={`/standings?division=${division}`} onClick={onClose} className="font-semibold text-blue-700 underline underline-offset-2">
            Go to Standings
          </Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <input type="hidden" name="division" value={division} />
          <div className="grid grid-cols-2 gap-4">
            <TeamSelect name="homeTeam" label="Home team" value={home} teams={teams} onChange={setHome} />
            <TeamSelect name="awayTeam" label="Away team" value={away} teams={teams} onChange={setAway} />

            {(["homeScore", "awayScore"] as const).map((name) => (
              <div key={name}>
                <label htmlFor={name} className="field-label">
                  {name === "homeScore" ? "Home score" : "Away score"}
                </label>
                <input
                  id={name}
                  name={name}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99}
                  required
                  defaultValue={game?.[name] ?? 0}
                  className="field h-14 text-center text-2xl font-bold tabular-nums"
                />
              </div>
            ))}

            <div className="col-span-2">
              <label htmlFor="rink" className="field-label">
                Rink
              </label>
              <div className="relative">
                <select id="rink" name="rink" defaultValue={game?.rink ?? RINKS[0]} className="field appearance-none pr-9">
                  {RINKS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>

            <div>
              <label htmlFor="date" className="field-label">
                Date
              </label>
              <input id="date" name="date" type="date" required defaultValue={initial.date} className="field" />
            </div>
            <div>
              <label htmlFor="time" className="field-label">
                Time
              </label>
              <input id="time" name="time" type="time" required defaultValue={initial.time} className="field" />
            </div>
          </div>

          <fieldset className="mt-4">
            <legend className="field-label">Game status</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {GAME_STATUSES.map((s) => (
                <label
                  key={s}
                  className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-sm font-medium text-neutral-700 transition-colors duration-150 hover:border-neutral-300 has-checked:border-neutral-900 has-checked:bg-neutral-900 has-checked:font-semibold has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600"
                >
                  <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} className="sr-only" />
                  {GAME_STATUS_LABELS[s]}
                </label>
              ))}
            </div>
          </fieldset>

          {status === "final" && (
            <div className="mt-4">
              <label htmlFor="overtime" className="field-label">
                Decided in
              </label>
              <div className="relative">
                <select id="overtime" name="overtime" defaultValue={game?.overtime ?? ""} className="field appearance-none pr-9">
                  <option value="">Regulation</option>
                  <option value="OT">Overtime</option>
                  <option value="SO">Shootout</option>
                </select>
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>
          )}

          <FormError message={error} />
          <ModalFooter pending={pending} submitLabel={game ? "Save changes" : "Create game"} onCancel={onClose} />
        </form>
      )}
    </Modal>
  );
}
