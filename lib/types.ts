import type { Division, GameStatus, OvertimeType, Rink } from "./constants";

export interface Game {
  id: string;
  division: Division;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  /** ISO timestamp */
  startsAt: string;
  rink: Rink;
  status: GameStatus;
  overtime: OvertimeType;
}

export interface Team {
  id: string;
  name: string;
  division: Division;
  wins: number;
  losses: number;
  otLosses: number;
  points: number;
  gamesPlayed: number;
  goalsFor: number;
  goalsAgainst: number;
}

export type FormResult = "W" | "L" | "O" | "T";

export type ActionResult = { ok: true } | { ok: false; error: string };
