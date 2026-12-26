// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface DaysVariables {
  /** `$from: Int!` */
  from: number;
  /** `$to: Int!` */
  to: number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface DaysData {
  days: {
    day: number;
    btc: bigint;
    psi: bigint;
    price: bigint;
    priceTiny: boolean;
  }[] | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(daysArtifact, { scalars })`). */
export const daysArtifact =
  "cHFsYQEiAAAAcAEAAgkAAAADMAUAAAMBhwAAAQACAAMABgABAAAAAQAAAKu31ABnQ6Q+lAEAAHsiayI6WyJkYXlzIiwiZGF5IiwiYnRjIiwicHNpIiwicHJpY2UiLCJwcmljZVRpbnkiXSwidSI6WzAsNCw1LDYsNyw4XSwicCI6WzMsNSw0LDksNSw5LDYsOSw3LDksOCw5XSwidiI6W1siZnJvbSIsMSw0LDRdLFsidG8iLDEsNCw0XV0sIm4iOlt7ImsiOiJyIiwidyI6NCwibSI6W1siZGF5cyIsMSwtMSwxXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoyLCJ6IjoxfSx7ImsiOiJsIiwidCI6MywidyI6NCwiZiI6LTF9LHsiayI6InIiLCJ3IjoxLCJtIjpbWyJkYXkiLDQsNCwwXSxbImJ0YyIsNSw4LDBdLFsicHNpIiw1LDgsMF0sWyJwcmljZSIsNSw4LDBdLFsicHJpY2VUaW55Iiw2LDEsMF1dLCJoIjoxfSx7ImsiOiJpIiwicyI6NH0seyJrIjoiaSIsInMiOjh9LHsiayI6ImIifV0sImQiOjAsImgiOjM2NDQxMTI2ODN9";

/**
 * The query, prepared:
 *
 *     # The btc pools of the days `$from` to `$to`: those that took a payment.
 *     query ($from: Int!, $to: Int!) {
 *         days(from: $from, to: $to) {
 *             day
 *             btc
 *             psi
 *             price
 *             priceTiny
 *         }
 *     }
 */
export const daysQuery: PqlTypedQuery<DaysVariables, DaysData> = /* @__PURE__ */ pqlQuery(daysArtifact);
