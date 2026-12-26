// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface QuoteVariables {
  /** `$now: UInt64!` */
  now: bigint | number;
  /** `$term: Int!` */
  term: number;
  /** `$amount: UInt64!` */
  amount: bigint | number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface QuoteData {
  quote: {
    closing: number;
    room: bigint;
    fits: boolean;
    price: bigint;
    priceTiny: boolean;
    yearly: bigint | null;
    yearlyAtLeast: boolean;
    bonds: bigint;
  } | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(quoteArtifact, { scalars })`). */
export const quoteArtifact =
  "cHFsYQEuAAAAcAEAAw0AAAAIMAgAAAMBBwKLAAADAAQABQAIAAYACQAHAAEAAAABAAAAAQAAAJG5FR3Zl+1sJQIAAHsiayI6WyJxdW90ZSIsImNsb3NpbmciLCJyb29tIiwiZml0cyIsInByaWNlIiwicHJpY2VUaW55IiwieWVhcmx5IiwieWVhcmx5QXRMZWFzdCIsImJvbmRzIl0sInUiOlswLDUsNiw3LDgsOSwxMCwxMSwxMl0sInAiOls1LDUsNiw5LDcsOSw4LDksOSw5LDEwLDksMTEsOSwxMiw5LDEzLDldLCJ2IjpbWyJub3ciLDEsNCw4XSxbInRlcm0iLDEsNywxXSxbImFtb3VudCIsMSw0LDhdXSwibiI6W3siayI6InIiLCJ3IjoxLCJtIjpbWyJxdW90ZSIsMSwtMSwxXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoyfSx7ImsiOiJyIiwidyI6MSwibSI6W1siY2xvc2luZyIsMyw0LDBdLFsicm9vbSIsNCw4LDBdLFsiZml0cyIsNSwxLDBdLFsicHJpY2UiLDQsOCwwXSxbInByaWNlVGlueSIsNSwxLDBdLFsieWVhcmx5Iiw2LC0xLDFdLFsieWVhcmx5QXRMZWFzdCIsNSwxLDBdLFsiYm9uZHMiLDQsOCwwXV0sImgiOjF9LHsiayI6ImkiLCJzIjo0fSx7ImsiOiJpIiwicyI6OH0seyJrIjoiYiJ9LHsiayI6Im8iLCJ0Ijo0fSx7ImsiOiJpIiwicyI6MX1dLCJkIjowLCJoIjozNjQ0MTEyNjgzfQ==";

/**
 * The query, prepared:
 *
 *     # What a payment of `$amount` psi into the pool of `$term`, made at the time
 *     # `$now`, would come to as that pool stands. Open while a person is typing
 *     # an amount into that pool's panel: the figures beside it are these.
 *     query ($now: UInt64!, $term: Int!, $amount: UInt64!) {
 *         quote(at: $now, term: $term, amount: $amount) {
 *             closing
 *             room
 *             fits
 *             price
 *             priceTiny
 *             yearly
 *             yearlyAtLeast
 *             bonds
 *         }
 *     }
 */
export const quoteQuery: PqlTypedQuery<QuoteVariables, QuoteData> = /* @__PURE__ */ pqlQuery(quoteArtifact);
