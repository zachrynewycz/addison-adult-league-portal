"use server";

import { revalidatePath } from "next/cache";
import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { runAction, UserFacingError } from "@/lib/run-action";
import { divisionSchema, docIdSchema, gameSchema } from "@/lib/schemas";
import { fromLeagueInputs } from "@/lib/dates";
import { COLLECTIONS, MAX_GAMES_PER_DIVISION } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";

const schedule = () => adminDb().collection(COLLECTIONS.schedule);

async function parseGame(form: FormData) {
  const game = gameSchema.parse(Object.fromEntries(form));
  const teams = await adminDb()
    .collection(COLLECTIONS.standings)
    .where("division", "==", game.division)
    .where("name", "in", [game.homeTeam, game.awayTeam])
    .get();
  if (teams.size < 2) throw new UserFacingError("Both teams must belong to this division.");

  // Field names match the existing Firestore documents.
  return {
    division: game.division,
    home_team: game.homeTeam,
    away_team: game.awayTeam,
    home_score: game.homeScore,
    away_score: game.awayScore,
    date: Timestamp.fromDate(fromLeagueInputs(game.date, game.time)),
    time: game.time,
    rink: game.rink,
    status: game.status === "final" ? game.overtime : "",
    game_status: game.status,
  };
}

export async function createGame(form: FormData): Promise<ActionResult> {
  const result = await runAction(async () => {
    const data = await parseGame(form);
    // ponytail: count-then-add can overshoot by a game or two under simultaneous submits; use a transaction if the cap must be exact.
    const { count } = (await schedule().where("division", "==", data.division).count().get()).data();
    if (count >= MAX_GAMES_PER_DIVISION) throw new UserFacingError(`Demo limit reached: Division ${data.division} already has ${MAX_GAMES_PER_DIVISION} games. Delete one to add another.`);
    await schedule().add(data);
  });
  revalidatePath("/schedule");
  revalidatePath("/standings");
  return result;
}

export async function updateGame(id: string, form: FormData): Promise<ActionResult> {
  const result = await runAction(async () => {
    const docId = docIdSchema.parse(id);
    const data = await parseGame(form);
    await schedule().doc(docId).update(data);
  });
  revalidatePath("/schedule");
  revalidatePath("/standings");
  return result;
}

export async function deleteGame(id: string): Promise<ActionResult> {
  const result = await runAction(async () => {
    await schedule().doc(docIdSchema.parse(id)).delete();
  });
  revalidatePath("/schedule");
  revalidatePath("/standings");
  return result;
}

export async function clearSchedule(division: number): Promise<ActionResult> {
  const result = await runAction(async () => {
    const snap = await schedule().where("division", "==", divisionSchema.parse(division)).get();
    const writer = adminDb().bulkWriter();
    await Promise.all([...snap.docs.map((doc) => writer.delete(doc.ref)), writer.close()]);
  });
  revalidatePath("/schedule");
  revalidatePath("/standings");
  return result;
}
