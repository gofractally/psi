// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface MaturingVariables {
  /** `$now: UInt64!` */
  now: bigint | number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface MaturingData {
  maturing: {
    from: number;
    matured: bigint;
    coming: bigint;
    closings: {
      maturity: number;
      maturesAt: bigint;
      name: string;
      bonds: bigint;
    }[];
  } | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(maturingArtifact, { scalars })`). */
export const maturingArtifact =
  "cHFsYQEkAAAAcAEAAQwAAAALMAkAAIMAAAEAAgADEAQAAAABAAIAAwABAAAABWbi2d5+9qIkAgAAeyJrIjpbIm1hdHVyaW5nIiwiZnJvbSIsIm1hdHVyZWQiLCJjb21pbmciLCJjbG9zaW5ncyIsIm1hdHVyaXR5IiwibWF0dXJlc0F0IiwibmFtZSIsImJvbmRzIl0sInUiOlswLDMsNCw1LDYsOCw5LDEwLDExXSwicCI6WzUsNSw2LDksNyw5LDgsOSw5LDksMTAsMTMsMTEsMTMsMTIsMTMsMTMsMTNdLCJ2IjpbWyJub3ciLDEsNCw4XV0sIm4iOlt7ImsiOiJyIiwidyI6NCwibSI6W1sibWF0dXJpbmciLDEsLTEsMV1dLCJoIjoxfSx7ImsiOiJvIiwidCI6Mn0seyJrIjoiciIsInciOjQsIm0iOltbImZyb20iLDMsNCwwXSxbIm1hdHVyZWQiLDQsOCwwXSxbImNvbWluZyIsNCw4LDBdLFsiY2xvc2luZ3MiLDUsLTEsMF1dLCJoIjoxfSx7ImsiOiJpIiwicyI6NH0seyJrIjoiaSIsInMiOjh9LHsiayI6ImwiLCJ0Ijo2LCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjQsIm0iOltbIm1hdHVyaXR5IiwzLDQsMF0sWyJtYXR1cmVzQXQiLDQsOCwwXSxbIm5hbWUiLDcsLTEsMF0sWyJib25kcyIsNCw4LDBdXSwiaCI6MX0seyJrIjoicyJ9XSwiZCI6MCwiaCI6MzY0NDExMjY4M30=";

/**
 * The query, prepared:
 *
 *     # What falls due and when, as of the time `$now`: the bonds that had matured
 *     # then and are not redeemed, and those that mature later, by the closing at
 *     # which they do. Open while the Supply section is shown.
 *     query ($now: UInt64!) {
 *         maturing(at: $now) {
 *             from
 *             matured
 *             coming
 *             closings {
 *                 maturity
 *                 maturesAt
 *                 name
 *                 bonds
 *             }
 *         }
 *     }
 */
export const maturingQuery: PqlTypedQuery<MaturingVariables, MaturingData> = /* @__PURE__ */ pqlQuery(maturingArtifact);
