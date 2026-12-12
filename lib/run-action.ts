import "server-only";
import { ZodError } from "zod";
import type { ActionResult } from "./types";

/** Uniform error shape for every mutating server action. Demo mode: no auth, limits are enforced per action. */
export async function runAction(fn: () => Promise<void>): Promise<ActionResult> {
  try {
    await fn();
    return { ok: true };
  } catch (error) {
    if (error instanceof ZodError) return { ok: false, error: error.issues[0]?.message ?? "Invalid input" };
    if (error instanceof UserFacingError) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: "Couldn’t save your change. Check your connection and try again in a moment." };
  }
}

export class UserFacingError extends Error {}
