"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Layers,
  LoaderCircle,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  ApiClientError,
  offerRequestKey,
  requestPlan,
} from "@/lib/client";
import { sampleScenario } from "@/lib/sample";
import { decodeScenario, encodeScenario } from "@/lib/share";
import type { OfferInput, PlanAnswer, Scenario } from "@/lib/types";
import type { OfferResultState } from "@/lib/result-state";
import { ComparisonView } from "./ComparisonView";
import { PlanDrawer } from "./PlanDrawer";
import { useToast } from "./ToastProvider";

const STORAGE_KEY = "aidatlas:scenario:v2";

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

export function CompareWorkspace() {
  const { pushToast } = useToast();
  const [hydrated, setHydrated] = useState(false);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [drawer, setDrawer] = useState<DrawerState>(CLOSED_DRAWER);
  const [states, setStates] = useState<Record<string, OfferResultState>>({});
  const [reloadNonce, setReloadNonce] = useState(0);
  const cacheRef = useRef<Map<string, PlanAnswer>>(new Map());
  const didInitRef = useRef(false);

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    try {
      const params = new URLSearchParams(window.location.search);
      const shared = params.get("s");
      const wantsSample = params.get("sample") === "1";
      const wantsStart = params.get("start") === "1";

      let initial = shared ? decodeScenario(shared) : null;
      if (!initial && !wantsSample) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) initial = decodeScenario(stored);
      }
      if (wantsSample) {
        initial = sampleScenario();
        pushToast({
          title: "Sample comparison loaded",
          description: "Three Minnesota economics offers, ready to compare.",
          tone: "info",
        });
      }
      if (initial) setScenario(initial);
      if (wantsStart || (!initial && !shared)) {
        setDrawer({ open: true, tab: "profile", firstRun: !initial });
      }
    } catch {
      // Storage can be unavailable in strict privacy modes.
    }
    setHydrated(true);
  }, [pushToast]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (scenario) {
        const encoded = encodeScenario(scenario);
        window.localStorage.setItem(STORAGE_KEY, encoded);
        const url = new URL(window.location.href);
        url.pathname = "/compare";
        url.search = "";
        url.searchParams.set("s", encoded);
        window.history.replaceState({}, "", url.toString());
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
        const url = new URL(window.location.href);
        url.pathname = "/compare";
        url.search = "";
        window.history.replaceState({}, "", url.toString());
      }
    } catch {
      // Keep working in memory when storage is unavailable.
    }
  }, [scenario, hydrated]);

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
          pushToast({
            title: "A plan needs attention",
            description: "Open the offer card to retry or adjust the details.",
            tone: "warning",
          });
        });
    }

    return () => controller.abort();
  }, [scenario, reloadNonce, pushToast]);

  const closeDrawer = useCallback(() => {
    setDrawer((current) => ({ ...current, open: false }));
  }, []);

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
    pushToast({
      title: "Comparison saved",
      description: "GradBuddy is refreshing your loan plans.",
      tone: "success",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSample() {
    setScenario(sampleScenario());
    setDrawer(CLOSED_DRAWER);
    pushToast({
      title: "Sample comparison loaded",
      description: "Three Minnesota economics offers, ready to compare.",
      tone: "info",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleReset() {
    setScenario(null);
    setStates({});
    setDrawer(CLOSED_DRAWER);
    pushToast({
      title: "Started a new comparison",
      description: "Your previous results were cleared from this browser.",
      tone: "info",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleShare() {
    if (!scenario) return;
    const encoded = encodeScenario(scenario);
    const url = `${window.location.origin}/compare?s=${encoded}`;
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
    pushToast({
      title: copied ? "Share link copied" : "Share link ready",
      description: copied
        ? "It includes the profile numbers you entered."
        : "The link is in your address bar.",
      tone: "success",
    });
  }

  function handlePrint() {
    window.print();
  }

  function handleRetry() {
    setReloadNonce((value) => value + 1);
    pushToast({
      title: "Retrying plan request",
      description: "Reaching GradBuddy for the latest result.",
      tone: "info",
    });
  }

  if (!hydrated) {
    return (
      <main className="compare-page">
        <div className="app-boot" role="status" aria-live="polite">
          <span className="boot-mark" aria-hidden="true" />
          <LoaderCircle className="spin" size={20} aria-hidden="true" />
          <span>Opening AidAtlas...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="compare-page">
      <AnimatePresence mode="wait" initial={false}>
        {scenario ? (
          <ComparisonView
            key="comparison"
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
          <motion.section
            key="empty"
            className="compare-empty"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="compare-empty-copy">
              <span className="hero-eyebrow">
                <Sparkles size={14} aria-hidden="true" />
                Your comparison starts here
              </span>
              <h1>
                See the real number behind every college offer.
              </h1>
              <p>
                Add one shared profile, bring up to four college offers, and
                compare real GradBuddy loan plans side by side. No account and
                nothing saved on our servers.
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-large"
                  onClick={openFirstRun}
                >
                  Build my comparison
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-large"
                  onClick={handleSample}
                >
                  <Play size={16} aria-hidden="true" />
                  Load a live sample
                </button>
              </div>
              <ul className="hero-trust">
                <li>
                  <ShieldCheck size={15} aria-hidden="true" />
                  No account needed
                </li>
                <li>
                  <BadgeCheck size={15} aria-hidden="true" />
                  Real GradBuddy plans
                </li>
              </ul>
            </div>
            <div className="compare-empty-panel">
              <div className="empty-panel-head">
                <span className="stage-number">01</span>
                <Layers size={19} aria-hidden="true" />
              </div>
              <h2>What you will see</h2>
              <ul>
                <li>Total borrowed for each offer</li>
                <li>Lowest fixed monthly payment</li>
                <li>Total repaid and debt-free year</li>
                <li>A signed GradBuddy plan link for every card</li>
              </ul>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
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
      </AnimatePresence>
    </main>
  );
}
