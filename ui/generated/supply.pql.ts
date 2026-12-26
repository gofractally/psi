// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export type SupplyVariables = Record<string, never>;

/** The data of the answer: what `read` gives as `data`. */
export interface SupplyData {
  supply: {
    issued: bigint;
    retired: bigint;
    existing: bigint;
    reserves: bigint;
    liquid: bigint;
    bonds: bigint;
    whole: bigint;
  } | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(supplyArtifact, { scalars })`). */
export const supplyArtifact =
  "cHFsYQEaAAAAcAEAAAkAAAAKEAcAAAABAAIAAwAEAAUABgDV5gzsubzt+q0BAAB7ImsiOlsic3VwcGx5IiwiaXNzdWVkIiwicmV0aXJlZCIsImV4aXN0aW5nIiwicmVzZXJ2ZXMiLCJsaXF1aWQiLCJib25kcyIsIndob2xlIl0sInUiOlswLDIsMyw0LDUsNiw3LDhdLCJwIjpbNSw1LDYsOSw3LDksOCw5LDksOSwxMCw5LDExLDksMTIsOV0sInYiOltdLCJuIjpbeyJrIjoiciIsInciOjEsIm0iOltbInN1cHBseSIsMSwtMSwxXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoyLCJ6IjoxfSx7ImsiOiJvIiwidCI6M30seyJrIjoiciIsInciOjEsIm0iOltbImlzc3VlZCIsNCw4LDBdLFsicmV0aXJlZCIsNCw4LDBdLFsiZXhpc3RpbmciLDQsOCwwXSxbInJlc2VydmVzIiw0LDgsMF0sWyJsaXF1aWQiLDQsOCwwXSxbImJvbmRzIiw0LDgsMF0sWyJ3aG9sZSIsNCw4LDBdXSwiaCI6MX0seyJrIjoiaSIsInMiOjh9XSwiZCI6MCwiaCI6MzY0NDExMjY4M30=";

/**
 * The query, prepared:
 *
 *     # Where every psi is: how much was ever issued and retired (the wallet's
 *     # plugin says those), psi's reserves, and the three parts that make the
 *     # whole. Open while the Supply section is shown.
 *     query {
 *         supply {
 *             issued
 *             retired
 *             existing
 *             reserves
 *             liquid
 *             bonds
 *             whole
 *         }
 *     }
 */
export const supplyQuery: PqlTypedQuery<SupplyVariables, SupplyData> = /* @__PURE__ */ pqlQuery(supplyArtifact);
