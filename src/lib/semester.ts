import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

/** Which semester this browser is looking at, when it isn't the active one. */
export const VIEWED_SEMESTER_COOKIE = "viewed-semester";

const PAGE_INCLUDE = {
  categories: { orderBy: { sortOrder: "asc" } },
  weeks: { orderBy: { weekNumber: "asc" } },
} as const;

export async function getActiveSemester() {
  return prisma.semester.findFirst({
    where: { isActive: true },
    include: PAGE_INCLUDE,
  });
}

/**
 * The semester pages should show: the one picked in the sidebar, or the active
 * one. When `isActive` is false the page must be read-only — the actions
 * enforce that too, through `assertActiveSemester`.
 *
 * Cached per request, so the layout and page share one lookup.
 */
export const getViewedSemester = cache(async () => {
  const id = (await cookies()).get(VIEWED_SEMESTER_COOKIE)?.value;
  const picked = id
    ? await prisma.semester.findUnique({ where: { id }, include: PAGE_INCLUDE })
    : null;
  // The picked one may have been deleted since.
  return picked ?? getActiveSemester();
});

/**
 * Refuses a write to any semester but the active one, so past records stay as
 * they were. Also catches a page left open while the treasurer started a new
 * semester. Takes the semester's id, or a lookup of the row being changed.
 */
export async function assertActiveSemester(
  target: string | PromiseLike<{ semesterId: string } | null>
) {
  const semesterId = typeof target === "string" ? target : (await target)?.semesterId;
  if (!semesterId) throw new Error("Not found");
  if (!(await isActiveSemester(semesterId))) throw new Error(INACTIVE_SEMESTER);
}

export const INACTIVE_SEMESTER =
  "This semester isn't active, so it can't be changed. Refresh to see the current one.";

export async function isActiveSemester(semesterId: string) {
  const count = await prisma.semester.count({
    where: { id: semesterId, isActive: true },
  });
  return count > 0;
}
