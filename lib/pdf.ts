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
const LINE: [number, number, number] = [220, 232, 247];
const SOFT: [number, number, number] = [244, 247, 251];
const BLUE: [number, number, number] = [0, 105, 201];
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
      fetchBase64("/fonts/inter-400.ttf"),
      fetchBase64("/fonts/inter-600.ttf"),
      fetchBase64("/logo-pdf.png"),
    ]);
    doc.addFileToVFS("Inter-Regular.ttf", regular);
    doc.addFont("Inter-Regular.ttf", "Inter", "normal");
    doc.addFileToVFS("Inter-SemiBold.ttf", semibold);
    doc.addFont("Inter-SemiBold.ttf", "Inter", "bold");
    family = "Inter";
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

  const text = (
    value: string,
    x: number,
    y: number,
    options?: { align?: "left" | "right" | "center" },
  ) => {
    if (options?.align === "right") {
      doc.text(value, x, y, { align: "right" });
    } else if (options?.align === "center") {
      doc.text(value, x, y, { align: "center" });
    } else {
      doc.text(value, x, y);
    }
  };

  let y = 0;

  const paragraph = (
    value: string,
    size: number,
    color: [number, number, number],
    style: "normal" | "bold" = "normal",
    width = CONTENT_W,
    lineHeight = 1.45,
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
    ensureSpace(30);
    y += 4;
    setFont("bold", 9.5, BLUE);
    doc.setCharSpace(0.8);
    doc.text(label.toUpperCase(), MARGIN, y);
    doc.setCharSpace(0);
    y += 10;
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
    doc.setLineWidth(0.6);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 12;
  };

  const drawPageHeader = (continuation = false) => {
    if (!continuation && logoData) {
      doc.addImage(logoData, "PNG", MARGIN, 30, 44, 44);
    }
    if (!continuation) {
      setFont("bold", 18, NAVY);
      doc.text("AidAtlas", MARGIN + 54, 52);
      setFont("normal", 9.8, MUTED);
      doc.text("College Offer Comparison", MARGIN + 54, 68);
      const date = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      setFont("normal", 8, MUTED);
      doc.text(`Prepared ${date}`, PAGE_W - MARGIN, 50, { align: "right" });
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.7);
      doc.line(MARGIN, 86, PAGE_W - MARGIN, 86);
      y = 110;
    } else {
      setFont("bold", 8.5, MUTED);
      doc.text("AidAtlas", MARGIN, 38);
      setFont("normal", 8.2, MUTED);
      doc.text("College Offer Comparison", PAGE_W - MARGIN, 38, { align: "right" });
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.5);
      doc.line(MARGIN, 48, PAGE_W - MARGIN, 48);
      y = 68;
    }
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > FOOTER_Y - 16) {
      doc.addPage();
      drawPageHeader(true);
    }
  };

  drawPageHeader(false);

  const profile = scenario.profile;
  const stateName =
    US_STATES.find(([code]) => code === profile.homeState)?.[1] ??
    profile.homeState;
  const yearlyContribution =
    profile.parentContribution + profile.studentContribution;

  setFont("bold", 20, NAVY);
  const heading =
    items.length === 1
      ? "Your offer, turned into a real plan."
      : `${items.length} offers, one clear comparison.`;
  doc.text(heading, MARGIN, y);
  y += 22;
  paragraph(
    `Prepared for a student from ${stateName} with ${formatCurrency(profile.familyIncome)} in household income and ${formatCurrency(yearlyContribution)} in yearly contributions.`,
    9.4,
    SLATE,
    "normal",
    CONTENT_W,
    1.45,
  );
  y += 6;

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
    setFont("normal", 7, MUTED);
    doc.text(label.toUpperCase(), x, y);
    setFont("bold", 10, NAVY);
    doc.text(value, x, y + 15);
  });
  y += 32;

  sectionTitle("Offer comparison");
  const colX = {
    offer: MARGIN,
    debtFree: PAGE_W - MARGIN,
  };
  const colRight = {
    borrowed: MARGIN + 238,
    monthly: MARGIN + 324,
    repaid: MARGIN + 402,
    aid: MARGIN + 470,
    debtFree: colX.debtFree,
  };

  const drawTableHeader = () => {
    ensureSpace(30);
    doc.setFillColor(SOFT[0], SOFT[1], SOFT[2]);
    doc.rect(MARGIN, y - 11, CONTENT_W, 19, "F");
    setFont("bold", 6.5, MUTED);
    doc.text("COLLEGE", colX.offer + 4, y + 1);
    doc.text("BORROWED", colRight.borrowed, y + 1, { align: "right" });
    doc.text("LOWEST / MO", colRight.monthly, y + 1, { align: "right" });
    doc.text("REPAID", colRight.repaid, y + 1, { align: "right" });
    doc.text("AID/YR", colRight.aid, y + 1, { align: "right" });
    doc.text("PAID OFF", colRight.debtFree - 2, y + 1, { align: "right" });
    y += 22;
  };

  drawTableHeader();
  for (const item of items) {
    ensureSpace(38);
    const { offer, metrics } = item;
    const nameLines = doc.splitTextToSize(offer.college.name, 160) as string[];
    setFont("bold", 8.9, NAVY);
    const firstLine = nameLines[0] ?? offer.college.name;
    doc.text(firstLine, colX.offer + 4, y);
    if (nameLines[1]) {
      setFont("normal", 7.4, MUTED);
      doc.text(nameLines[1], colX.offer + 4, y + 10);
    }
    setFont("normal", 7.3, MUTED);
    doc.text(planSubtitle(item), colX.offer + 4, y + (nameLines[1] ? 20 : 11));

    const rowY = y + 2;
    if (metrics.feasible) {
      setFont("bold", 8.9, NAVY);
      doc.text(
        formatCurrency(metrics.borrowed),
        colRight.borrowed,
        rowY,
        { align: "right" },
      );
      doc.text(
        metrics.lowestMonthlyPayment !== null
          ? formatMonthly(metrics.lowestMonthlyPayment)
          : "Not available",
        colRight.monthly,
        rowY,
        { align: "right" },
      );
      doc.text(
        formatCurrency(metrics.totalRepaid),
        colRight.repaid,
        rowY,
        { align: "right" },
      );
      doc.text(
        formatCurrency(metrics.aidPerYear),
        colRight.aid,
        rowY,
        { align: "right" },
      );
      doc.text(
        metrics.kind === "no-loans"
          ? "No loans"
          : metrics.debtFreeYear
            ? String(metrics.debtFreeYear)
            : "See plan",
        colRight.debtFree - 2,
        rowY,
        { align: "right" },
      );
    } else {
      setFont("bold", 8.4, [180, 78, 0]);
      doc.text("No workable plan", colRight.borrowed + 6, rowY, {
        align: "right",
      });
    }
    y += nameLines[1] ? 36 : 28;
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
    doc.setLineWidth(0.4);
    doc.line(MARGIN, y - 8, PAGE_W - MARGIN, y - 8);
  }

  if (insights.length > 0) {
    sectionTitle("Key insights");
    for (const insight of insights) {
      ensureSpace(46);
      paragraph(insight.title, 9.6, NAVY, "bold", CONTENT_W, 1.35);
      paragraph(insight.body, 8.6, SLATE, "normal", CONTENT_W, 1.45);
      y += 7;
    }
  }

  sectionTitle("Offer details");
  for (const item of items) {
    ensureSpace(76);
    const { offer, plan, metrics } = item;
    paragraph(offer.college.name, 10.6, NAVY, "bold", CONTENT_W, 1.25);
    paragraph(planSubtitle(item), 8.2, MUTED, "normal", CONTENT_W, 1.35);
    y += 2;
    if (metrics.feasible) {
      paragraph(
        `Total borrowed: ${formatCurrency(metrics.borrowed)}   |   Lowest fixed monthly: ${
          metrics.lowestMonthlyPayment !== null
            ? formatMonthly(metrics.lowestMonthlyPayment)
            : "Not available"
        }   |   Total repaid: ${formatCurrency(metrics.totalRepaid)}`,
        8.6,
        SLATE,
        "normal",
        CONTENT_W,
        1.45,
      );
      paragraph(
        `Aid per year: ${formatCurrency(metrics.aidPerYear)}   |   Debt-free by: ${
          metrics.kind === "no-loans"
            ? "No loans needed"
            : metrics.debtFreeYear
              ? metrics.debtFreeYear
              : "See plan"
        }`,
        8.6,
        SLATE,
        "normal",
        CONTENT_W,
        1.45,
      );
    } else {
      paragraph(
        `Aid per year: ${formatCurrency(metrics.aidPerYear)}   |   Net price per year: ${formatCurrency(metrics.netPricePerYear)}   |   Monthly gap: ${
          metrics.monthlyGap !== null
            ? `${formatCurrency(metrics.monthlyGap)}/mo`
            : "Not available"
        }`,
        8.6,
        SLATE,
        "normal",
        CONTENT_W,
        1.45,
      );
    }
    y += 3;
    const explanation =
      plan.explanation.kind === "no-plan"
        ? `${plan.explanation.title}. ${plan.explanation.reason ?? plan.explanation.lead}`
        : plan.explanation.lead;
    paragraph(explanation, 8.6, SLATE, "normal", CONTENT_W, 1.42);
    y += 8;
  }

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, FOOTER_Y - 14, PAGE_W - MARGIN, FOOTER_Y - 14);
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
