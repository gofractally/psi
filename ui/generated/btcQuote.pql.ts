// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface BtcQuoteVariables {
  /** `$now: UInt64!` */
  now: bigint | number;
  /** `$amount: UInt64!` */
  amount: bigint | number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface BtcQuoteData {
  quoteBtc: {
    day: number;
    price: bigint;
    priceTiny: boolean;
    psi: bigint;
  } | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(btcQuoteArtifact, { scalars })`). */
export const btcQuoteArtifact =
  "cHFsYQEgAAAAcAEAAggAAAAJMAQAAAMBhwAAAgAEAAMAAQAAAAEAAACF4qBTtNgpBmIBAAB7ImsiOlsicXVvdGVCdGMiLCJkYXkiLCJwcmljZSIsInByaWNlVGlueSIsInBzaSJdLCJ1IjpbMCw0LDUsNiw3XSwicCI6WzUsNSw2LDksNyw5LDgsOSw5LDldLCJ2IjpbWyJub3ciLDEsNCw4XSxbImFtb3VudCIsMSw0LDhdXSwibiI6W3siayI6InIiLCJ3IjoxLCJtIjpbWyJxdW90ZUJ0YyIsMSwtMSwxXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoyfSx7ImsiOiJyIiwidyI6MSwibSI6W1siZGF5IiwzLDQsMF0sWyJwcmljZSIsNCw4LDBdLFsicHJpY2VUaW55Iiw1LDEsMF0sWyJwc2kiLDQsOCwwXV0sImgiOjF9LHsiayI6ImkiLCJzIjo0fSx7ImsiOiJpIiwicyI6OH0seyJrIjoiYiJ9XSwiZCI6MCwiaCI6MzY0NDExMjY4M30=";

/**
 * The query, prepared:
 *
 *     # What a payment of `$amount` btc into the pool of the day the time `$now`
 *     # is in would come to as that pool stands. Open while a person is typing an
 *     # amount into the btc pool's panel.
 *     query ($now: UInt64!, $amount: UInt64!) {
 *         quoteBtc(at: $now, amount: $amount) {
 *             day
 *             price
 *             priceTiny
 *             psi
 *         }
 *     }
 */
export const btcQuoteQuery: PqlTypedQuery<BtcQuoteVariables, BtcQuoteData> = /* @__PURE__ */ pqlQuery(btcQuoteArtifact);
