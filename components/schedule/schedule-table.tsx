import { Fragment } from "react";
import { TeamBadge } from "@/components/shared/team-badge";
import { EmptyState } from "@/components/shared/page-header";
import { GameActions } from "./game-actions";
import { formatDay, formatShortDate, formatTime, weekId } from "@/lib/dates";
import { GAME_STATUS_LABELS, type GameStatus } from "@/lib/constants";
import type { Game } from "@/lib/types";

const STATUS_STYLES: Record<GameStatus, string> = {
  final: "bg-green-50 text-green-700",
  in_progress: "bg-blue-50 text-blue-700",
  scheduled: "bg-neutral-100 text-neutral-600",
  postponed: "bg-amber-50 text-amber-700",
};

function groupByWeek(games: Game[]) {
  const weeks: { id: number; games: Game[] }[] = [];
  for (const game of games) {
    const id = weekId(game.startsAt);
    if (weeks.at(-1)?.id === id) weeks.at(-1)!.games.push(game);
    else weeks.push({ id, games: [game] });
  }
  return weeks;
}

function weekRange(games: Game[]) {
  const first = formatShortDate(games[0].startsAt);
  const last = formatShortDate(games.at(-1)!.startsAt);
  return first === last ? first : `${first} – ${last}`;
}

function Team({ name, muted }: { name: string; muted: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <TeamBadge name={name} />
      <span className={muted ? "text-neutral-500" : "font-semibold text-neutral-900"}>{name}</span>
    </div>
  );
}

export function ScheduleTable({ games }: { games: Game[] }) {
  if (games.length === 0) {
    return (
      <EmptyState
        title="No games scheduled in this division yet"
        hint="Use “Create game” to add the first one."
      />
    );
  }

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[960px] border-collapse">
        <thead className="border-b border-neutral-200 bg-neutral-50/60">
          <tr>
            <th className="th pl-7">Home</th>
            <th className="th">Score</th>
            <th className="th">Away</th>
            <th className="th">Date</th>
            <th className="th">Time</th>
            <th className="th">Rink</th>
            <th className="th">Status</th>
            <th className="th pr-5">
                <span className="sr-only">Actions</span>
              </th>
          </tr>
        </thead>
        <tbody>
          {groupByWeek(games).map((week, i) => (
            <Fragment key={week.id}>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="colgroup"
                  colSpan={8}
                  className="h-10 pl-7 text-left text-xs font-semibold tracking-wider text-neutral-500 uppercase"
                >
                  Week {i + 1} · {weekRange(week.games)}
                </th>
              </tr>
              {week.games.map((game) => {
                const final = game.status === "final";
                const homeWon = final && game.homeScore > game.awayScore;
                const awayWon = final && game.awayScore > game.homeScore;
                const hasScore = final || game.status === "in_progress";
                return (
                  <tr key={game.id} className="border-b border-neutral-100 last:border-0">
                    <td className="td pl-7">
                      <Team name={game.homeTeam} muted={awayWon} />
                    </td>
                    <td className="td tabular-nums">
                      {hasScore ? (
                        <span aria-label={`${game.homeScore} to ${game.awayScore}`}>
                          <span className={awayWon ? "text-neutral-500" : "font-bold text-neutral-900"}>{game.homeScore}</span>
                          <span className="mx-2 text-neutral-300">–</span>
                          <span className={homeWon ? "text-neutral-500" : "font-bold text-neutral-900"}>{game.awayScore}</span>
                        </span>
                      ) : (
                        <span className="text-neutral-300">—</span>
                      )}
                    </td>
                    <td className="td">
                      <Team name={game.awayTeam} muted={homeWon} />
                    </td>
                    <td className="td text-neutral-600">{formatDay(game.startsAt)}</td>
                    <td className="td text-neutral-600">{formatTime(game.startsAt)}</td>
                    <td className="td">
                      <span className="rounded-md bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-700">{game.rink}</span>
                    </td>
                    <td className="td">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[game.status]}`}>
                        {GAME_STATUS_LABELS[game.status]}
                        {final && game.overtime && ` · ${game.overtime}`}
                      </span>
                    </td>
                    <td className="td pr-5">
                        <GameActions game={game} />
                      </td>
                  </tr>
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
