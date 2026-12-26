// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export type MineVariables = Record<string, never>;

/** The data of the answer: what `read` gives as `data`. */
export interface MineData {
  me: {
    account: string;
    bids: {
      closing: number;
      term: number;
      paid: bigint;
      bonds: bigint;
      closesAt: bigint;
      maturesAt: bigint;
    }[];
    moreBids: boolean;
    btcBids: {
      day: number;
      paid: bigint;
      psi: bigint;
      endsAt: bigint;
    }[];
    moreBtcBids: boolean;
    held: {
      token: number;
      amount: bigint;
    }[] | null;
    heldFailed: string;
    bonds: {
      maturity: number;
      token: number;
      name: string;
      maturesAt: bigint;
      amount: bigint;
    }[] | null;
    moreBonds: boolean;
    accepted: boolean;
  } | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(mineArtifact, { scalars })`). */
export const mineArtifact =
  "cHFsYQFKAAAAcAEAACEAAAAHEB8AAAABEAYAAAABAAIAAwAEAAUAAgADEAQAAAABAAIAAwAEAAUQAgAAAAEABgAHEAUAAAABAAIAAwAEAAgACQCyRFxoS+R2maEFAAB7ImsiOlsibWUiLCJhY2NvdW50IiwiYmlkcyIsImNsb3NpbmciLCJ0ZXJtIiwicGFpZCIsImJvbmRzIiwiY2xvc2VzQXQiLCJtYXR1cmVzQXQiLCJtb3JlQmlkcyIsImJ0Y0JpZHMiLCJkYXkiLCJwYWlkIiwicHNpIiwiZW5kc0F0IiwibW9yZUJ0Y0JpZHMiLCJoZWxkIiwidG9rZW4iLCJhbW91bnQiLCJoZWxkRmFpbGVkIiwiYm9uZHMiLCJtYXR1cml0eSIsInRva2VuIiwibmFtZSIsIm1hdHVyZXNBdCIsImFtb3VudCIsIm1vcmVCb25kcyIsImFjY2VwdGVkIl0sInUiOlswLDIsMyw1LDYsNyw4LDksMTAsMTEsMTIsMTQsMTUsMTYsMTcsMTgsMTksMjEsMjIsMjMsMjQsMjYsMjcsMjgsMjksMzAsMzEsMzJdLCJwIjpbMyw1LDQsOSw1LDksNiwxMyw3LDEzLDgsMTMsOSwxMywxMCwxMywxMSwxMywxMyw5LDE0LDksMTUsMTMsMTYsMTMsMTcsMTMsMTgsMTMsMjAsOSwyMSw5LDIyLDEzLDIzLDEzLDI1LDksMjYsOSwyNywxMywyOCwxMywyOSwxMywzMCwxMywzMSwxMywzMyw5LDM0LDldLCJ2IjpbXSwibiI6W3siayI6InIiLCJ3Ijo0LCJtIjpbWyJtZSIsMSwtMSwxXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoyfSx7ImsiOiJyIiwidyI6NCwibSI6W1siYWNjb3VudCIsMywtMSwwXSxbImJpZHMiLDQsLTEsMF0sWyJtb3JlQmlkcyIsOSwxLDBdLFsiYnRjQmlkcyIsMTAsLTEsMF0sWyJtb3JlQnRjQmlkcyIsOSwxLDBdLFsiaGVsZCIsMTIsLTEsMV0sWyJoZWxkRmFpbGVkIiwzLC0xLDBdLFsiYm9uZHMiLDE1LC0xLDFdLFsibW9yZUJvbmRzIiw5LDEsMF0sWyJhY2NlcHRlZCIsOSwxLDBdXSwiaCI6MX0seyJrIjoicyJ9LHsiayI6ImwiLCJ0Ijo1LCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjEsIm0iOltbImNsb3NpbmciLDYsNCwwXSxbInRlcm0iLDcsMSwwXSxbInBhaWQiLDgsOCwwXSxbImJvbmRzIiw4LDgsMF0sWyJjbG9zZXNBdCIsOCw4LDBdLFsibWF0dXJlc0F0Iiw4LDgsMF1dLCJoIjoxfSx7ImsiOiJpIiwicyI6NH0seyJrIjoiaSIsInMiOjF9LHsiayI6ImkiLCJzIjo4fSx7ImsiOiJiIn0seyJrIjoibCIsInQiOjExLCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjEsIm0iOltbImRheSIsNiw0LDBdLFsicGFpZCIsOCw4LDBdLFsicHNpIiw4LDgsMF0sWyJlbmRzQXQiLDgsOCwwXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoxMywieiI6MX0seyJrIjoibCIsInQiOjE0LCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjEsIm0iOltbInRva2VuIiw2LDQsMF0sWyJhbW91bnQiLDgsOCwwXV0sImgiOjF9LHsiayI6Im8iLCJ0IjoxNiwieiI6MX0seyJrIjoibCIsInQiOjE3LCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjQsIm0iOltbIm1hdHVyaXR5Iiw2LDQsMF0sWyJ0b2tlbiIsNiw0LDBdLFsibmFtZSIsMywtMSwwXSxbIm1hdHVyZXNBdCIsOCw4LDBdLFsiYW1vdW50Iiw4LDgsMF1dLCJoIjoxfV0sImQiOjAsImgiOjM2NDQxMTI2ODN9";

/**
 * The query, prepared:
 *
 *     # The signed-in person's own: payments not yet taken, and what they hold at psi.
 *     {
 *         me {
 *             account
 *             bids {
 *                 closing
 *                 term
 *                 paid
 *                 bonds
 *                 closesAt
 *                 maturesAt
 *             }
 *             moreBids
 *             btcBids {
 *                 day
 *                 paid
 *                 psi
 *                 endsAt
 *             }
 *             moreBtcBids
 *             held {
 *                 token
 *                 amount
 *             }
 *             heldFailed
 *             bonds {
 *                 maturity
 *                 token
 *                 name
 *                 maturesAt
 *                 amount
 *             }
 *             moreBonds
 *             accepted
 *         }
 *     }
 */
export const mineQuery: PqlTypedQuery<MineVariables, MineData> = /* @__PURE__ */ pqlQuery(mineArtifact);
