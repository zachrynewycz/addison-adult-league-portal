import "server-only";
import type { DocumentData, Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebase/admin";
import { COLLECTIONS, GAME_STATUSES, OVERTIME_TYPES, RECENT_FORM_GAMES, RINKS, type Division, type GameStatus } from "./constants";
import type { FormResult, Game, Team } from "./types";

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const oneOf = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

function toGame(id: string, d: DocumentData): Game {
  const startsAt = (d.date as Timestamp | undefined)?.toDate() ?? new Date(0);
  // Games saved before `game_status` existed: past games were final, future ones scheduled.
  const fallback: GameStatus = startsAt.getTime() < Date.now() ? "final" : "scheduled";
  return {
    id,
    division: d.division,
    homeTeam: String(d.home_team ?? ""),
    awayTeam: String(d.away_team ?? ""),
    homeScore: num(d.home_score),
    awayScore: num(d.away_score),
    startsAt: startsAt.toISOString(),
    rink: oneOf(RINKS, d.rink, "OLY"),
    status: oneOf(GAME_STATUSES, d.game_status, fallback),
    overtime: oneOf(OVERTIME_TYPES, d.status, ""),
  };
}

function toTeam(id: string, d: DocumentData): Team {
  return {
    id,
    name: String(d.name ?? ""),
    division: d.division,
    wins: num(d.wins),
    losses: num(d.losses),
    otLosses: num(d.ot_losses),
    points: num(d.points),
    gamesPlayed: num(d.games_played),
    goalsFor: num(d.goals_for),
    goalsAgainst: num(d.goals_against),
  };
}

// Sorting happens here instead of in the query so no composite Firestore index is required.
export async function getSchedule(division: Division): Promise<Game[]> {
  const snap = await adminDb().collection(COLLECTIONS.schedule).where("division", "==", division).get();
  return snap.docs.map((doc) => toGame(doc.id, doc.data())).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function getStandings(division: Division): Promise<Team[]> {
  const snap = await adminDb().collection(COLLECTIONS.standings).where("division", "==", division).get();
  return snap.docs
    .map((doc) => toTeam(doc.id, doc.data()))
    .sort(
      (a, b) =>
        b.points - a.points ||
        a.losses - b.losses ||
        b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) ||
        a.name.localeCompare(b.name),
    );
}

/** Last results per team, oldest → newest, from final games. */
export function recentForm(games: Game[]): Map<string, FormResult[]> {
  const form = new Map<string, FormResult[]>();
  for (const g of games) {
    if (g.status !== "final") continue;
    for (const [team, ours, theirs] of [
      [g.homeTeam, g.homeScore, g.awayScore],
      [g.awayTeam, g.awayScore, g.homeScore],
    ] as const) {
      const result: FormResult = ours > theirs ? "W" : ours === theirs ? "T" : g.overtime ? "O" : "L";
      form.set(team, [...(form.get(team) ?? []), result].slice(-RECENT_FORM_GAMES));
    }
  }
  return form;
}
