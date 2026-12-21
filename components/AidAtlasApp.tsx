"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import {
  ApiClientError,
  offerRequestKey,
  requestPlan,
} from "@/lib/client";
import { sampleScenario } from "@/lib/sample";
import { decodeScenario, encodeScenario } from "@/lib/share";
import type { OfferInput, PlanAnswer, Scenario } from "@/lib/types";
import type { OfferResultState } from "@/lib/result-state";
import { AtlasMark } from "./AtlasMark";
import { ComparisonView } from "./ComparisonView";
import { Landing } from "./Landing";
import { PlanDrawer } from "./PlanDrawer";

const STORAGE_KEY = "aidatlas:scenario:v1";

const BLANK_SCENARIO: Scenario = {
  version: 1,
  profile: {
    homeState: "MN",
    familyIncome: 52000,
    parentContribution: 2500,
    studentContribution: 3000,
  },
  offers: [],
};

interface DrawerState {
  open: boolean;
  tab: "profile" | "offers";
  offerId?: string;
  firstRun: boolean;
}

const CLOSED_DRAWER: DrawerState = {
  open: false,
  tab: "profile",
  firstRun: false,
};

function friendlyRetryDelay(seconds?: number): string {
  if (!seconds || seconds < 1) return "Please wait a moment and try again.";
  if (seconds < 60) return `Please wait about ${seconds} seconds and try again.`;
  const minutes = Math.ceil(seconds / 60);
  return `Please wait about ${minutes} minute${minutes === 1 ? "" : "s"} and try again.`;
}

export function AidAtlasApp() {
  const [hydrated, setHydrated] = useState(false);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [drawer, setDrawer] = useState<DrawerState>(CLOSED_DRAWER);
  const [states, setStates] = useState<Record<string, OfferResultState>>({});
  const [reloadNonce, setReloadNonce] = useState(0);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(
    null,
  );
  const cacheRef = useRef<Map<string, PlanAnswer>>(new Map());

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const shared = params.get("s");
      let initial = shared ? decodeScenario(shared) : null;
      if (!initial) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) initial = decodeScenario(stored);
      }
      if (initial) setScenario(initial);
    } catch {
      // Ignore storage access errors and start on the landing page.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (scenario) {
        const encoded = encodeScenario(scenario);
        window.localStorage.setItem(STORAGE_KEY, encoded);
        const url = new URL(window.location.href);
        url.searchParams.set("s", encoded);
        window.history.replaceState({}, "", url.toString());
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
        const url = new URL(window.location.href);
        url.searchParams.delete("s");
        window.history.replaceState({}, "", url.toString());
      }
    } catch {
      // Storage can be disabled in private modes; the app still works in memory.
    }
  }, [scenario, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!scenario) {
      setStates({});
      return;
    }

    const controller = new AbortController();
    const initialStates: Record<string, OfferResultState> = {};
    const pending: { offer: OfferInput; key: string }[] = [];

    for (const offer of scenario.offers) {
      const key = offerRequestKey(scenario, offer);
      const cached = cacheRef.current.get(key);
      if (cached) {
        initialStates[offer.id] = { status: "success", key, plan: cached };
      } else {
        initialStates[offer.id] = { status: "loading", key };
        pending.push({ offer, key });
      }
    }
    setStates(initialStates);

    for (const { offer, key } of pending) {
      requestPlan(scenario, offer, controller.signal)
        .then(({ plan }) => {
          if (controller.signal.aborted) return;
          cacheRef.current.set(key, plan);
          if (cacheRef.current.size > 60) {
            const oldestKey = cacheRef.current.keys().next().value;
            if (oldestKey) cacheRef.current.delete(oldestKey);
          }
          setStates((previous) => {
            if (previous[offer.id]?.key !== key) return previous;
            return {
              ...previous,
              [offer.id]: { status: "success", key, plan },
            };
          });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
          let message =
            error instanceof Error
              ? error.message
              : "We could not build this plan right now.";
          let statusCode: number | undefined;
          let field: string | undefined;
          let retryAfter: number | undefined;
          if (error instanceof ApiClientError) {
            statusCode = error.status;
            field = error.payload.field;
            retryAfter = error.payload.retry_after;
            if (error.status === 429 || error.payload.retry_after) {
              message = `${error.message} ${friendlyRetryDelay(error.payload.retry_after)}`.trim();
            }
          }
          setStates((previous) => {
            if (previous[offer.id]?.key !== key) return previous;
            return {
              ...previous,
              [offer.id]: {
                status: "error",
                key,
                error: message,
                statusCode,
                field,
                retryAfter,
              },
            };
          });
        });
    }

    return () => controller.abort();
  }, [scenario, reloadNonce]);

  const closeDrawer = useCallback(() => {
    setDrawer((current) => ({ ...current, open: false }));
  }, []);

  function showToast(message: string) {
    setToast({ message, id: Date.now() });
  }

  function openFirstRun() {
    setDrawer({ open: true, tab: "profile", firstRun: true });
  }

  function openEditProfile() {
    setDrawer({ open: true, tab: "profile", firstRun: false });
  }

  function openEditOffer(offerId: string) {
    setDrawer({ open: true, tab: "offers", offerId, firstRun: false });
  }

  function handleSaveDrawer(nextScenario: Scenario) {
    setScenario(nextScenario);
    setDrawer(CLOSED_DRAWER);
    showToast("Comparison saved. GradBuddy is building fresh plans.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSample() {
    setScenario(sampleScenario());
    setDrawer(CLOSED_DRAWER);
    showToast("Sample loaded: three Minnesota economics offers.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleReset() {
    setScenario(null);
    setStates({});
    setDrawer(CLOSED_DRAWER);
    showToast("Started a new comparison.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleShare() {
    if (!scenario) return;
    const encoded = encodeScenario(scenario);
    const url = `${window.location.origin}${window.location.pathname}?s=${encoded}`;
    window.history.replaceState({}, "", url);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }
    showToast(
      copied
        ? "Share link copied. It includes the profile numbers you entered."
        : "Share link is ready in your address bar.",
    );
  }

  function handlePrint() {
    window.print();
  }

  function handleRetry() {
    setReloadNonce((value) => value + 1);
  }

  if (!hydrated) {
    return (
      <div className="app-boot" role="status" aria-live="polite">
        <AtlasMark />
        <LoaderCircle className="spin" size={20} aria-hidden="true" />
        <span>Opening AidAtlas...</span>
      </div>
    );
  }

  return (
    <>
      {scenario ? (
        <ComparisonView
          scenario={scenario}
          states={states}
          onEditProfile={openEditProfile}
          onEditOffer={openEditOffer}
          onShare={handleShare}
          onPrint={handlePrint}
          onReset={handleReset}
          onRetry={handleRetry}
        />
      ) : (
        <Landing onStart={openFirstRun} onSample={handleSample} />
      )}

      {drawer.open ? (
        <PlanDrawer
          key={`${drawer.tab}-${drawer.offerId ?? "none"}-${drawer.firstRun}`}
          initialScenario={scenario ?? BLANK_SCENARIO}
          initialTab={drawer.tab}
          focusOfferId={drawer.offerId}
          isFirstRun={drawer.firstRun}
          onClose={closeDrawer}
          onSave={handleSaveDrawer}
        />
      ) : null}

      {toast ? (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          {toast.message}
        </div>
      ) : null}
    </>
  );
}
