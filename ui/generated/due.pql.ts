// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface DueVariables {
  /** `$now: UInt64!` */
  now: bigint | number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface DueData {
  lines: {
    id: number;
    due: bigint;
  }[];
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(dueArtifact, { scalars })`). */
export const dueArtifact =
  "cHFsYQEWAAAAcAEAAQUAAAAFEAMAAAAMIACDAQAAAKFG/3Nlw6txCAEAAHsiayI6WyJsaW5lcyIsImlkIiwiZHVlIl0sInUiOlswLDIsM10sInAiOls1LDUsNiw5LDcsOV0sInYiOltbIm5vdyIsMSw0LDhdXSwibiI6W3siayI6InIiLCJ3Ijo0LCJtIjpbWyJsaW5lcyIsMSwtMSwwXV0sImgiOjF9LHsiayI6ImwiLCJ0IjoyLCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjEsIm0iOltbImlkIiwzLDEsMF0sWyJkdWUiLDQsOCwwXV0sImgiOjF9LHsiayI6ImkiLCJzIjoxfSx7ImsiOiJpIiwicyI6OH1dLCJkIjowLCJoIjozNjQ0MTEyNjgzfQ==";

/**
 * The query, prepared:
 *
 *     # What each budget line is due and not paid at the time `$now`. Apart from
 *     # the rest, so that asking it again as the clock moves changes those figures
 *     # and nothing else on the page.
 *     query ($now: UInt64!) {
 *         lines {
 *             id
 *             due(at: $now)
 *         }
 *     }
 */
export const dueQuery: PqlTypedQuery<DueVariables, DueData> = /* @__PURE__ */ pqlQuery(dueArtifact);
