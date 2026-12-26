// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface PoolsVariables {
  /** `$from: Int!` */
  from: number;
  /** `$to: Int!` */
  to: number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface PoolsData {
  pools: {
    closing: number;
    term: number;
    paid: bigint;
    bonds: bigint;
    price: bigint;
    priceTiny: boolean;
    yearly: bigint | null;
    yearlyAtLeast: boolean;
    closesAt: bigint;
    maturesAt: bigint;
  }[] | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(poolsArtifact, { scalars })`). */
export const poolsArtifact =
  "cHFsYQEsAAAAcAEAAg4AAAACMAoAAAMBhwAAAQACAAMABAAJAAcACgAFAAYAAQAAAAEAAACfVENz7qHfmoECAAB7ImsiOlsicG9vbHMiLCJjbG9zaW5nIiwidGVybSIsInBhaWQiLCJib25kcyIsInByaWNlIiwicHJpY2VUaW55IiwieWVhcmx5IiwieWVhcmx5QXRMZWFzdCIsImNsb3Nlc0F0IiwibWF0dXJlc0F0Il0sInUiOlswLDQsNSw2LDcsOCw5LDEwLDExLDEyLDEzXSwicCI6WzMsNSw0LDksNSw5LDYsOSw3LDksOCw5LDksOSwxMCw5LDExLDksMTIsOSwxMyw5XSwidiI6W1siZnJvbSIsMSw0LDRdLFsidG8iLDEsNCw0XV0sIm4iOlt7ImsiOiJyIiwidyI6NCwibSI6W1sicG9vbHMiLDEsLTEsMV1dLCJoIjoxfSx7ImsiOiJvIiwidCI6MiwieiI6MX0seyJrIjoibCIsInQiOjMsInciOjQsImYiOi0xfSx7ImsiOiJyIiwidyI6MSwibSI6W1siY2xvc2luZyIsNCw0LDBdLFsidGVybSIsNSwxLDBdLFsicGFpZCIsNiw4LDBdLFsiYm9uZHMiLDYsOCwwXSxbInByaWNlIiw2LDgsMF0sWyJwcmljZVRpbnkiLDcsMSwwXSxbInllYXJseSIsOCwtMSwxXSxbInllYXJseUF0TGVhc3QiLDcsMSwwXSxbImNsb3Nlc0F0Iiw2LDgsMF0sWyJtYXR1cmVzQXQiLDYsOCwwXV0sImgiOjF9LHsiayI6ImkiLCJzIjo0fSx7ImsiOiJpIiwicyI6MX0seyJrIjoiaSIsInMiOjh9LHsiayI6ImIifSx7ImsiOiJvIiwidCI6Nn1dLCJkIjowLCJoIjozNjQ0MTEyNjgzfQ==";

/**
 * The query, prepared:
 *
 *     # The bond pools of the closings `$from` to `$to`: those that took a payment.
 *     query ($from: Int!, $to: Int!) {
 *         pools(from: $from, to: $to) {
 *             closing
 *             term
 *             paid
 *             bonds
 *             price
 *             priceTiny
 *             yearly
 *             yearlyAtLeast
 *             closesAt
 *             maturesAt
 *         }
 *     }
 */
export const poolsQuery: PqlTypedQuery<PoolsVariables, PoolsData> = /* @__PURE__ */ pqlQuery(poolsArtifact);
