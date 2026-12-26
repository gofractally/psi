// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface PublicVariables {
  /** `$now: UInt64!` */
  now: bigint | number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface PublicData {
  config: {
    token: number;
    btc: number;
    precision: number;
    btcPrecision: number;
    period: number;
    day: number;
    forSale: bigint;
    btcRate: bigint;
    terms: Uint8Array;
  } | null;
  totals: {
    reserves: bigint;
    sold: bigint;
    redeemed: bigint;
    owed: bigint;
    paidLines: bigint;
    paidBtc: bigint;
    mintedLines: bigint;
    mintedRedeem: bigint;
    mintedBtc: bigint;
    minted: bigint;
    btc: bigint;
  };
  open: {
    closing: number;
    closesAt: bigint;
    pools: {
      term: number;
      paid: bigint;
      bonds: bigint;
      carried: bigint;
      price: bigint;
      priceTiny: boolean;
      yearly: bigint | null;
      yearlyAtLeast: boolean;
      maturesAt: bigint;
    }[];
    day: number;
    today: {
      day: number;
      btc: bigint;
      psi: bigint;
      carried: bigint;
      price: bigint;
      priceTiny: boolean;
      endsAt: bigint;
    } | null;
  } | null;
  lines: {
    id: number;
    trustee: string;
    beneficiary: string;
    rate: bigint;
    paid: bigint;
    minted: bigint;
  }[];
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(publicArtifact, { scalars })`). */
export const publicArtifact =
  "cHFsYQGAAAAAcAEAAToAAAAAEAkAAAABAAcACAADAAQABQAGAAkAARALAAAAAQACAAMABAAFAAYABwAIAAkACgAEMBcAAIMAAAEAAhAJAAEAAgADAAgABAAJAAcACgAGAAMABBAHAAAAAQACAAUAAwAGAAQABRAGAAAAAQACAAUACQAKAAEAAAA3VeBHiP1PiMYIAAB7ImsiOlsiY29uZmlnIiwidG9rZW4iLCJidGMiLCJwcmVjaXNpb24iLCJidGNQcmVjaXNpb24iLCJwZXJpb2QiLCJkYXkiLCJmb3JTYWxlIiwiYnRjUmF0ZSIsInRlcm1zIiwidG90YWxzIiwicmVzZXJ2ZXMiLCJzb2xkIiwicmVkZWVtZWQiLCJvd2VkIiwicGFpZExpbmVzIiwicGFpZEJ0YyIsIm1pbnRlZExpbmVzIiwibWludGVkUmVkZWVtIiwibWludGVkQnRjIiwibWludGVkIiwiYnRjIiwib3BlbiIsImNsb3NpbmciLCJjbG9zZXNBdCIsInBvb2xzIiwidGVybSIsInBhaWQiLCJib25kcyIsImNhcnJpZWQiLCJwcmljZSIsInByaWNlVGlueSIsInllYXJseSIsInllYXJseUF0TGVhc3QiLCJtYXR1cmVzQXQiLCJkYXkiLCJ0b2RheSIsImRheSIsImJ0YyIsInBzaSIsImNhcnJpZWQiLCJwcmljZSIsInByaWNlVGlueSIsImVuZHNBdCIsImxpbmVzIiwiaWQiLCJ0cnVzdGVlIiwiYmVuZWZpY2lhcnkiLCJyYXRlIiwicGFpZCIsIm1pbnRlZCJdLCJ1IjpbMCwyLDMsNCw1LDYsNyw4LDksMTAsMTEsMTMsMTQsMTUsMTYsMTcsMTgsMTksMjAsMjEsMjIsMjMsMjQsMjcsMjgsMjksMzEsMzIsMzMsMzQsMzUsMzYsMzcsMzgsMzksNDAsNDEsNDMsNDQsNDUsNDYsNDcsNDgsNDksNTAsNTIsNTMsNTQsNTUsNTYsNTddLCJwIjpbNSw1LDYsOSw3LDksOCw5LDksOSwxMCw5LDExLDksMTIsOSwxMyw5LDE0LDksMTYsNSwxNyw5LDE4LDksMTksOSwyMCw5LDIxLDksMjIsOSwyMyw5LDI0LDksMjUsOSwyNiw5LDI3LDksMjksNSwzMCw5LDMxLDksMzIsOSwzMywxMywzNCwxMywzNSwxMywzNiwxMywzNywxMywzOCwxMywzOSwxMyw0MCwxMyw0MSwxMyw0Myw5LDQ0LDksNDUsMTMsNDYsMTMsNDcsMTMsNDgsMTMsNDksMTMsNTAsMTMsNTEsMTMsNTQsNSw1NSw5LDU2LDksNTcsOSw1OCw5LDU5LDksNjAsOV0sInYiOltbIm5vdyIsMSw1LDhdXSwibiI6W3siayI6InIiLCJ3Ijo0LCJtIjpbWyJjb25maWciLDEsLTEsMV0sWyJ0b3RhbHMiLDcsLTEsMF0sWyJvcGVuIiw4LC0xLDFdLFsibGluZXMiLDE2LC0xLDBdXSwiaCI6MX0seyJrIjoibyIsInQiOjJ9LHsiayI6InIiLCJ3Ijo0LCJtIjpbWyJ0b2tlbiIsMyw0LDBdLFsiYnRjIiwzLDQsMF0sWyJwcmVjaXNpb24iLDQsMSwwXSxbImJ0Y1ByZWNpc2lvbiIsNCwxLDBdLFsicGVyaW9kIiwzLDQsMF0sWyJkYXkiLDMsNCwwXSxbImZvclNhbGUiLDUsOCwwXSxbImJ0Y1JhdGUiLDUsOCwwXSxbInRlcm1zIiw2LC0xLDBdXSwiaCI6MX0seyJrIjoiaSIsInMiOjR9LHsiayI6ImkiLCJzIjoxfSx7ImsiOiJpIiwicyI6OH0seyJrIjoieSJ9LHsiayI6InIiLCJ3IjoxLCJtIjpbWyJyZXNlcnZlcyIsNSw4LDBdLFsic29sZCIsNSw4LDBdLFsicmVkZWVtZWQiLDUsOCwwXSxbIm93ZWQiLDUsOCwwXSxbInBhaWRMaW5lcyIsNSw4LDBdLFsicGFpZEJ0YyIsNSw4LDBdLFsibWludGVkTGluZXMiLDUsOCwwXSxbIm1pbnRlZFJlZGVlbSIsNSw4LDBdLFsibWludGVkQnRjIiw1LDgsMF0sWyJtaW50ZWQiLDUsOCwwXSxbImJ0YyIsNSw4LDBdXSwiaCI6MX0seyJrIjoibyIsInQiOjl9LHsiayI6InIiLCJ3Ijo0LCJtIjpbWyJjbG9zaW5nIiwzLDQsMF0sWyJjbG9zZXNBdCIsNSw4LDBdLFsicG9vbHMiLDEwLC0xLDBdLFsiZGF5IiwzLDQsMF0sWyJ0b2RheSIsMTQsLTEsMV1dLCJoIjoxfSx7ImsiOiJsIiwidCI6MTEsInciOjQsImYiOi0xfSx7ImsiOiJyIiwidyI6MSwibSI6W1sidGVybSIsNCwxLDBdLFsicGFpZCIsNSw4LDBdLFsiYm9uZHMiLDUsOCwwXSxbImNhcnJpZWQiLDUsOCwwXSxbInByaWNlIiw1LDgsMF0sWyJwcmljZVRpbnkiLDEyLDEsMF0sWyJ5ZWFybHkiLDEzLC0xLDFdLFsieWVhcmx5QXRMZWFzdCIsMTIsMSwwXSxbIm1hdHVyZXNBdCIsNSw4LDBdXSwiaCI6MX0seyJrIjoiYiJ9LHsiayI6Im8iLCJ0Ijo1fSx7ImsiOiJvIiwidCI6MTV9LHsiayI6InIiLCJ3IjoxLCJtIjpbWyJkYXkiLDMsNCwwXSxbImJ0YyIsNSw4LDBdLFsicHNpIiw1LDgsMF0sWyJjYXJyaWVkIiw1LDgsMF0sWyJwcmljZSIsNSw4LDBdLFsicHJpY2VUaW55IiwxMiwxLDBdLFsiZW5kc0F0Iiw1LDgsMF1dLCJoIjoxfSx7ImsiOiJsIiwidCI6MTcsInciOjQsImYiOi0xfSx7ImsiOiJyIiwidyI6NCwibSI6W1siaWQiLDQsMSwwXSxbInRydXN0ZWUiLDE4LC0xLDBdLFsiYmVuZWZpY2lhcnkiLDE4LC0xLDBdLFsicmF0ZSIsNSw4LDBdLFsicGFpZCIsNSw4LDBdLFsibWludGVkIiw1LDgsMF1dLCJoIjoxfSx7ImsiOiJzIn1dLCJkIjowLCJoIjozNjQ0MTEyNjgzfQ==";

/**
 * The query, prepared:
 *
 *     # What everybody sees of psi at the time `$now` (the page's clock): what it
 *     # runs by, its totals, what is open, the budget's lines. Asked again with a
 *     # later time once the page's clock is past `closesAt` or the day's `endsAt`.
 *     query ($now: UInt64!) {
 *         config {
 *             token
 *             btc
 *             precision
 *             btcPrecision
 *             period
 *             day
 *             forSale
 *             btcRate
 *             terms
 *         }
 *         totals {
 *             reserves
 *             sold
 *             redeemed
 *             owed
 *             paidLines
 *             paidBtc
 *             mintedLines
 *             mintedRedeem
 *             mintedBtc
 *             minted
 *             btc
 *         }
 *         open(at: $now) {
 *             closing
 *             closesAt
 *             pools {
 *                 term
 *                 paid
 *                 bonds
 *                 carried
 *                 price
 *                 priceTiny
 *                 yearly
 *                 yearlyAtLeast
 *                 maturesAt
 *             }
 *             day
 *             today {
 *                 day
 *                 btc
 *                 psi
 *                 carried
 *                 price
 *                 priceTiny
 *                 endsAt
 *             }
 *         }
 *         lines {
 *             id
 *             trustee
 *             beneficiary
 *             rate
 *             paid
 *             minted
 *         }
 *     }
 */
export const publicQuery: PqlTypedQuery<PublicVariables, PublicData> = /* @__PURE__ */ pqlQuery(publicArtifact);
