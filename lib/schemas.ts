import { z } from "zod";
import { DIVISIONS, GAME_STATUSES, OVERTIME_TYPES, RINKS } from "./constants";

/** Firestore auto-ids: no slashes, so they can't address other paths. */
export const docIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/, "Invalid id");

const divisionSchema = z.coerce
  .number()
  .int()
  .refine((n) => (DIVISIONS as readonly number[]).includes(n), "Invalid division");
const teamNameSchema = z.string().trim().min(1, "Team name is required").max(40, "Team name is too long");
const score = z.coerce.number().int().min(0).max(99);
const stat = z.coerce.number().int().min(0).max(999);

export const gameSchema = z
  .object({
    division: divisionSchema,
    homeTeam: teamNameSchema,
    awayTeam: teamNameSchema,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date is required"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Time is required"),
    rink: z.enum(RINKS),
    homeScore: score.default(0),
    awayScore: score.default(0),
    status: z.enum(GAME_STATUSES).default("scheduled"),
    overtime: z.enum(OVERTIME_TYPES).default(""),
  })
  .refine((g) => g.homeTeam !== g.awayTeam, { message: "Home and away teams must be different", path: ["awayTeam"] });

export const teamSchema = z.object({ division: divisionSchema, name: teamNameSchema });

export const teamStatsSchema = z.object({
  wins: stat,
  losses: stat,
  otLosses: stat,
  goalsFor: stat,
  goalsAgainst: stat,
});

export { divisionSchema };
