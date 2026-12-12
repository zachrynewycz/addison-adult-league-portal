import { TeamBadge } from "@/components/shared/team-badge";
import { EmptyState } from "@/components/shared/page-header";
import { TeamActions } from "./team-actions";
import { PLAYOFF_SPOTS } from "@/lib/constants";
import type { FormResult, Team } from "@/lib/types";

const FORM_STYLES: Record<FormResult, string> = {
  W: "bg-green-50 text-green-700",
  L: "bg-red-50 text-red-600",
  O: "bg-amber-50 text-amber-700",
  T: "bg-neutral-100 text-neutral-600",
};
const FORM_LABELS: Record<FormResult, string> = { W: "win", L: "loss", O: "overtime loss", T: "tie" };

const STAT_COLUMNS = [
  { key: "gamesPlayed", label: "GP", title: "Games played" },
  { key: "wins", label: "W", title: "Wins" },
  { key: "losses", label: "L", title: "Losses" },
  { key: "otLosses", label: "OTL", title: "Overtime losses" },
  { key: "points", label: "PTS", title: "Points" },
  { key: "goalsFor", label: "GF", title: "Goals for" },
  { key: "goalsAgainst", label: "GA", title: "Goals against" },
] as const;

function Diff({ value }: { value: number }) {
  const color = value > 0 ? "text-green-600" : value < 0 ? "text-red-600" : "text-neutral-500";
  return <span className={`font-medium ${color}`}>{value > 0 ? `+${value}` : value}</span>;
}

export function StandingsTable({ teams, form }: { teams: Team[]; form: Map<string, FormResult[]> }) {
  if (teams.length === 0) {
    return <EmptyState title="No teams in this division yet" hint="Use “Add team” to create the first one." />;
  }

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse">
        <thead className="border-b border-neutral-200 bg-neutral-50/60">
          <tr>
            <th className="th w-16 pl-7">
              <span className="sr-only">Rank</span>
            </th>
            <th className="th">Team</th>
            {STAT_COLUMNS.map((c) => (
              <th key={c.key} className="th text-center">
                <abbr title={c.title} className="no-underline">
                  {c.label}
                </abbr>
              </th>
            ))}
            <th className="th text-center">
              <abbr title="Goal differential" className="no-underline">
                Diff
              </abbr>
            </th>
            <th className="th text-center">Last 5</th>
            <th className="th pr-5">
                <span className="sr-only">Actions</span>
              </th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team, i) => {
            const cutoff = i === PLAYOFF_SPOTS - 1 && teams.length > PLAYOFF_SPOTS;
            const results = form.get(team.name) ?? [];
            return (
              <tr key={team.id} className={cutoff ? "border-b-2 border-dashed border-neutral-300" : "border-b border-neutral-100 last:border-0"}>
                <td className="td h-[60px] pl-7 text-neutral-500 tabular-nums">{i + 1}</td>
                <td className="td">
                  <div className="flex items-center gap-3">
                    <TeamBadge name={team.name} />
                    <span className="font-semibold text-neutral-900">{team.name}</span>
                  </div>
                </td>
                {STAT_COLUMNS.map((c) => (
                  <td
                    key={c.key}
                    className={`td text-center tabular-nums ${c.key === "points" ? "font-bold text-neutral-900" : "text-neutral-600"}`}
                  >
                    {team[c.key]}
                  </td>
                ))}
                <td className="td text-center tabular-nums">
                  <Diff value={team.goalsFor - team.goalsAgainst} />
                </td>
                <td className="td">
                  {results.length > 0 ? (
                    <ol className="flex justify-center gap-1" aria-label={`Last ${results.length}: ${results.map((r) => FORM_LABELS[r]).join(", ")}`}>
                      {results.map((r, j) => (
                        <li
                          key={j}
                          aria-hidden="true"
                          className={`flex size-5 items-center justify-center rounded text-[10px] font-bold ${FORM_STYLES[r]}`}
                        >
                          {r}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <span className="block text-center text-neutral-300">—</span>
                  )}
                </td>
                <td className="td pr-5">
                    <TeamActions team={team} />
                  </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
