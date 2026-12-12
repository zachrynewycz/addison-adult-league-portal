"use server";

import { revalidatePath } from "next/cache";
import { adminDb } from "@/lib/firebase/admin";
import { runAction, UserFacingError } from "@/lib/run-action";
import { divisionSchema, docIdSchema, teamSchema, teamStatsSchema } from "@/lib/schemas";
import { COLLECTIONS, MAX_TEAMS_PER_DIVISION, POINTS_PER_OT_LOSS, POINTS_PER_WIN } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";

const standings = () => adminDb().collection(COLLECTIONS.standings);

const EMPTY_STATS = { wins: 0, losses: 0, ot_losses: 0, points: 0, games_played: 0, goals_for: 0, goals_against: 0 };

function done(result: ActionResult) {
  revalidatePath("/standings");
  revalidatePath("/schedule");
  return result;
}

export async function addTeam(form: FormData): Promise<ActionResult> {
  return done(
    await runAction(async () => {
      const { name, division } = teamSchema.parse(Object.fromEntries(form));
      const { count } = (await standings().where("division", "==", division).count().get()).data();
      if (count >= MAX_TEAMS_PER_DIVISION) throw new UserFacingError(`Demo limit reached: Division ${division} already has ${MAX_TEAMS_PER_DIVISION} teams.`);
      const dupe = await standings().where("division", "==", division).where("name", "==", name).limit(1).get();
      if (!dupe.empty) throw new UserFacingError(`${name} is already in Division ${division}.`);
      await standings().add({ name, division, ...EMPTY_STATS });
    }),
  );
}

export async function updateTeamStats(id: string, form: FormData): Promise<ActionResult> {
  return done(
    await runAction(async () => {
      const s = teamStatsSchema.parse(Object.fromEntries(form));
      await standings()
        .doc(docIdSchema.parse(id))
        .update({
          wins: s.wins,
          losses: s.losses,
          ot_losses: s.otLosses,
          goals_for: s.goalsFor,
          goals_against: s.goalsAgainst,
          games_played: s.wins + s.losses + s.otLosses,
          points: s.wins * POINTS_PER_WIN + s.otLosses * POINTS_PER_OT_LOSS,
        });
    }),
  );
}

export async function deleteTeam(id: string): Promise<ActionResult> {
  return done(
    await runAction(async () => {
      await standings().doc(docIdSchema.parse(id)).delete();
    }),
  );
}

export async function resetStandings(division: number): Promise<ActionResult> {
  return done(
    await runAction(async () => {
      const snap = await standings().where("division", "==", divisionSchema.parse(division)).get();
      const writer = adminDb().bulkWriter();
      await Promise.all([...snap.docs.map((doc) => writer.update(doc.ref, EMPTY_STATS)), writer.close()]);
    }),
  );
}
