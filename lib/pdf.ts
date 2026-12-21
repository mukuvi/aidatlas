import type { OfferResultState } from "./result-state";
import type { OfferInput, PlanAnswer, Scenario } from "./types";
import { offerRequestKey } from "./client";
import { buildInsights, compareResults, type ComparisonItem } from "./compare";
import { formatCurrency, formatMonthly } from "./format";
import { US_STATES } from "./schemas";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 44;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_Y = PAGE_H - 42;

const NAVY: [number, number, number] = [0, 21, 72];
const SLATE: [number, number, number] = [51, 74, 107];
const MUTED: [number, number, number] = [92, 111, 140];
const ORANGE: [number, number, number] = [253, 128, 2];

async function fetchBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function effectiveResults(scenario: Scenario, states: Record<string, OfferResultState>) {
  return scenario.offers.flatMap((offer) => {
    const state = states[offer.id];
    if (!state) return [];
    const key = offerRequestKey(scenario, offer);
    if (state.key !== key || state.status !== "success") return [];
    return [{ offer, plan: state.plan }];
  });
}

function degreeLabel(value: OfferInput["degreeType"]): string {
  if (value === "bachelors") return "Bachelor's";
  if (value === "associates") return "Associate";
  return "Master's";
}

function housingLabel(value: OfferInput["housing"]): string {
  if (value === "on_campus") return "On campus";
  if (value === "off_campus_with_family") return "Off campus, with family";
  return "Off campus, not with family";
}

function planSubtitle(item: ComparisonItem): string {
  return `${item.offer.major.name}, ${degreeLabel(item.offer.degreeType)}, ${housingLabel(item.offer.housing)}`;
}

export async function generateComparisonPdf(
  scenario: Scenario,
  states: Record<string, OfferResultState>,
): Promise<{ fileName: string; pages: number }> {
  const results = effectiveResults(scenario, states);
  if (results.length === 0) {
    throw new Error("Build at least one plan before downloading a PDF.");
  }
  const items = compareResults(results);
  const insights = buildInsights(items);
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  let family = "helvetica";
  let logoData: string | null = null;
  try {
    const [regular, semibold, logo] = await Promise.all([
      fetchBase64("/fonts/poppins-400.ttf"),
      fetchBase64("/fonts/poppins-600.ttf"),
      fetchBase64("/logo-pdf.png"),
    ]);
    doc.addFileToVFS("Poppins-Regular.ttf", regular);
    doc.addFont("Poppins-Regular.ttf", "Poppins", "normal");
    doc.addFileToVFS("Poppins-SemiBold.ttf", semibold);
    doc.addFont("Poppins-SemiBold.ttf", "Poppins", "bold");
    family = "Poppins";
    logoData = `data:image/png;base64,${logo}`;
  } catch {
    family = "helvetica";
  }

  const setFont = (
    style: "normal" | "bold",
    size: number,
    color: [number, number, number] = NAVY,
  ) => {
    doc.setFont(family, style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > FOOTER_Y - 18) {
      doc.addPage();
      drawPageHeader(true);
    }
  };

  const paragraph = (
    value: string,
    size: number,
    color: [number, number, number],
    style: "normal" | "bold" = "normal",
    width = CONTENT_W,
    lineHeight = 1.42,
    x = MARGIN,
  ) => {
    setFont(style, size, color);
    const lines = doc.splitTextToSize(value, width) as string[];
    const step = size * lineHeight;
    for (const line of lines) {
      ensureSpace(step);
      doc.text(line, x, y);
      y += step;
    }
  };

  const sectionTitle = (label: string) => {
    ensureSpace(28);
    y += 5;
    setFont("bold", 9.1, ORANGE);
    doc.setCharSpace(0.7);
    doc.text(label.toUpperCase(), MARGIN, y);
    doc.setCharSpace(0);
    y += 14;
  };

  function drawPageHeader(continuation = false) {
    if (!continuation && logoData) {
      doc.addImage(logoData, "PNG", MARGIN, 30, 42, 42);
    }
    if (!continuation) {
      setFont("bold", 17.5, NAVY);
      doc.text("AidAtlas", MARGIN + 52, 52);
      setFont("normal", 9.4, MUTED);
      doc.text("College Offer Comparison", MARGIN + 52, 67);
      const date = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      setFont("normal", 7.8, MUTED);
      doc.text(`Prepared ${date}`, PAGE_W - MARGIN, 52, { align: "right" });
      y = 108;
    } else {
      setFont("bold", 8.6, MUTED);
      doc.text("AidAtlas", MARGIN, 38);
      setFont("normal", 8.2, MUTED);
      doc.text("College Offer Comparison", PAGE_W - MARGIN, 38, {
        align: "right",
      });
      y = 66;
    }
  }

  drawPageHeader(false);

  const profile = scenario.profile;
  const stateName =
    US_STATES.find(([code]) => code === profile.homeState)?.[1] ??
    profile.homeState;
  const yearlyContribution =
    profile.parentContribution + profile.studentContribution;

  setFont("bold", 21, NAVY);
  doc.text(
    items.length === 1
      ? "Your offer, turned into a real plan."
      : `${items.length} offers, one clear comparison.`,
    MARGIN,
    y,
  );
  y += 22;
  paragraph(
    `Prepared for a student from ${stateName} with ${formatCurrency(profile.familyIncome)} in household income and ${formatCurrency(yearlyContribution)} in yearly contributions.`,
    9.2,
    SLATE,
    "normal",
    CONTENT_W,
    1.42,
  );
  y += 5;

  sectionTitle("Student profile");
  const profileCols = [
    ["Home state", stateName],
    ["Household income", formatCurrency(profile.familyIncome)],
    ["Family pays / year", formatCurrency(profile.parentContribution)],
    ["Student pays / year", formatCurrency(profile.studentContribution)],
  ];
  const colW = CONTENT_W / 4;
  profileCols.forEach(([label, value], index) => {
    const x = MARGIN + index * colW;
    setFont("normal", 6.8, MUTED);
    doc.text(label.toUpperCase(), x, y);
    setFont("bold", 10.2, NAVY);
    doc.text(value, x, y + 14);
  });
  y += 30;

  sectionTitle("Offer comparison");
  for (const item of items) {
    ensureSpace(58);
    const { offer, metrics } = item;
    setFont("bold", 10.2, NAVY);
    doc.text(offer.college.name, MARGIN, y);
    y += 11;
    setFont("normal", 7.6, MUTED);
    doc.text(planSubtitle(item), MARGIN, y);
    y += 14;

    if (metrics.feasible) {
      const metricsRow: [string, string][] = [
        ["Borrowed", formatCurrency(metrics.borrowed)],
        [
          "Lowest / mo",
          metrics.lowestMonthlyPayment !== null
            ? formatMonthly(metrics.lowestMonthlyPayment)
            : "Not available",
        ],
        ["Repaid", formatCurrency(metrics.totalRepaid)],
        ["Aid / yr", formatCurrency(metrics.aidPerYear)],
        [
          "Paid off",
          metrics.kind === "no-loans"
            ? "No loans"
            : metrics.debtFreeYear
              ? String(metrics.debtFreeYear)
              : "See plan",
        ],
      ];
      metricsRow.forEach(([label, value], index) => {
        const x = MARGIN + index * colW;
        setFont("normal", 6.4, MUTED);
        doc.text(label.toUpperCase(), x, y);
        setFont("bold", 8.8, NAVY);
        doc.text(value, x, y + 11);
      });
      y += 26;
    } else {
      setFont("bold", 8.8, NAVY);
      doc.text("No workable plan for this offer with the current profile.", MARGIN, y + 2);
      y += 18;
    }
  }

  if (insights.length > 0) {
    sectionTitle("Key insights");
    for (const insight of insights) {
      ensureSpace(34);
      paragraph(insight.title, 9.3, NAVY, "bold", CONTENT_W, 1.28);
      paragraph(insight.body, 8.3, SLATE, "normal", CONTENT_W, 1.4);
      y += 5;
    }
  }

  sectionTitle("Offer details");
  for (const item of items) {
    ensureSpace(64);
    const { offer, plan, metrics } = item;
    paragraph(offer.college.name, 10.2, NAVY, "bold", CONTENT_W, 1.25);
    paragraph(planSubtitle(item), 7.8, MUTED, "normal", CONTENT_W, 1.3);
    y += 2;
    if (metrics.feasible) {
      setFont("normal", 8.3, SLATE);
      const detailLine = `Total borrowed ${formatCurrency(metrics.borrowed)}   ·   Lowest fixed monthly ${
        metrics.lowestMonthlyPayment !== null
          ? formatMonthly(metrics.lowestMonthlyPayment)
          : "Not available"
      }   ·   Total repaid ${formatCurrency(metrics.totalRepaid)}`;
      const detailLines = doc.splitTextToSize(detailLine, CONTENT_W) as string[];
      for (const line of detailLines) {
        ensureSpace(12);
        doc.text(line, MARGIN, y);
        y += 12;
      }
      setFont("normal", 8.3, SLATE);
      const secondLine = `Aid per year ${formatCurrency(metrics.aidPerYear)}   ·   Debt-free by ${
        metrics.kind === "no-loans"
          ? "No loans needed"
          : metrics.debtFreeYear
            ? metrics.debtFreeYear
            : "See plan"
      }`;
      const secondLines = doc.splitTextToSize(secondLine, CONTENT_W) as string[];
      for (const line of secondLines) {
        ensureSpace(12);
        doc.text(line, MARGIN, y);
        y += 12;
      }
    } else {
      paragraph(
        `Aid per year ${formatCurrency(metrics.aidPerYear)}   ·   Net price per year ${formatCurrency(metrics.netPricePerYear)}   ·   Monthly gap ${
          metrics.monthlyGap !== null
            ? `${formatCurrency(metrics.monthlyGap)}/mo`
            : "Not available"
        }`,
        8.3,
        SLATE,
        "normal",
        CONTENT_W,
        1.4,
      );
    }
    const explanation =
      plan.explanation.kind === "no-plan"
        ? `${plan.explanation.title}. ${plan.explanation.reason ?? plan.explanation.lead}`
        : plan.explanation.lead;
    y += 2;
    paragraph(explanation, 8.3, SLATE, "normal", CONTENT_W, 1.4);
    y += 7;
  }

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    setFont("normal", 7.1, MUTED);
    doc.text(
      "Estimates generated by the GradBuddy Plan API. Not official financial aid offers.",
      MARGIN,
      FOOTER_Y,
    );
    doc.text(
      `Page ${page} of ${totalPages}`,
      PAGE_W - MARGIN,
      FOOTER_Y,
      { align: "right" },
    );
  }

  const fileName = "AidAtlas-College-Offer-Comparison.pdf";
  doc.save(fileName);
  return { fileName, pages: totalPages };
}
