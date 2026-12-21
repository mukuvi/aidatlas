import type { PlanAnswer } from "./types";

export type OfferResultState =
  | { status: "loading"; key: string }
  | { status: "success"; key: string; plan: PlanAnswer }
  | {
      status: "error";
      key: string;
      error: string;
      statusCode?: number;
      field?: string;
      retryAfter?: number;
    };
