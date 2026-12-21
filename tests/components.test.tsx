import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HomePage } from "@/components/HomePage";
import { MetricChart } from "@/components/MetricChart";
import { OfferCard } from "@/components/OfferCard";
import { compareResults } from "@/lib/compare";
import { sampleScenario } from "@/lib/sample";
import {
  CARLETON_PLAN,
  MACALESTER_PLAN,
  NO_PLAN,
  UMN_PLAN,
} from "./fixtures/plans";

const offers = sampleScenario().offers;
const [umnOffer, carletonOffer, macalesterOffer] = offers;

describe("HomePage", () => {
  it("explains the product and links to the comparison routes", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /the college offer is real/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/No account needed/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/College planning, made clear/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /start comparing/i })[0]).toHaveAttribute(
      "href",
      "/compare?start=1",
    );
    expect(screen.getAllByRole("link", { name: /see a live sample/i })[0]).toHaveAttribute(
      "href",
      "/compare?sample=1",
    );
    expect(screen.getByText(/Why AidAtlas/i)).toBeInTheDocument();
    expect(screen.queryByText(/Cosmo Hacks/i)).not.toBeInTheDocument();
  });
});

describe("MetricChart", () => {
  it("switches metrics and exposes an accessible table", async () => {
    const user = userEvent.setup();
    const items = compareResults([
      { offer: umnOffer, plan: UMN_PLAN },
      { offer: carletonOffer, plan: CARLETON_PLAN },
      { offer: macalesterOffer, plan: MACALESTER_PLAN },
    ]);
    render(<MetricChart items={items} />);

    expect(
      screen.getByRole("heading", { name: /total borrowed across college/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("$28,752").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("tab", { name: "Repaid" }));
    expect(
      screen.getByRole("heading", { name: /total repaid after graduation/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("$33,612").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("tab", { name: "Aid / yr" }));
    expect(
      screen.getByRole("heading", {
        name: /estimated aid and scholarships per year/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("$89,716").length).toBeGreaterThan(0);

    expect(
      screen.getByText("View this chart as a table"),
    ).toBeInTheDocument();
  });

  it("labels offers without a workable plan", () => {
    const items = compareResults([
      { offer: umnOffer, plan: UMN_PLAN },
      { offer: macalesterOffer, plan: NO_PLAN },
    ]);
    render(<MetricChart items={items} />);
    expect(screen.getAllByText("No workable plan").length).toBeGreaterThan(0);
  });
});

describe("OfferCard", () => {
  it("shows a plan, expands details, and links to GradBuddy", async () => {
    const user = userEvent.setup();
    const items = compareResults([{ offer: umnOffer, plan: UMN_PLAN }]);
    render(
      <OfferCard
        offer={umnOffer}
        state={{ status: "success", key: "k", plan: UMN_PLAN }}
        item={items[0]}
        onEdit={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /University of Minnesota/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("$28,752")).toBeInTheDocument();
    expect(screen.getByText("$285/mo")).toBeInTheDocument();
    expect(screen.getByText("2034")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /open gradbuddy plan/i });
    expect(link).toHaveAttribute(
      "href",
      "https://uat.gradbuddy.io/undergrad-planner?plan=fixture-174066&sig=test",
    );

    expect(screen.queryByText("From GradBuddy")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /why this plan/i }));
    expect(screen.getByText("From GradBuddy")).toBeInTheDocument();
    expect(screen.getByText(/Paying only the minimum would cost/i)).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: /borrowed/i }),
    ).toBeInTheDocument();
  });

  it("explains a no-plan result and its fixes", async () => {
    const user = userEvent.setup();
    const items = compareResults([{ offer: macalesterOffer, plan: NO_PLAN }]);
    render(
      <OfferCard
        offer={macalesterOffer}
        state={{ status: "success", key: "k", plan: NO_PLAN }}
        item={items[0]}
        onEdit={vi.fn()}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText("Needs attention")).toBeInTheDocument();
    expect(screen.getByText("$2,126/mo")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /why this plan/i }));
    expect(screen.getByText("Ways to close the gap")).toBeInTheDocument();
    expect(screen.getByText("Earn or save while in school")).toBeInTheDocument();
  });

  it("shows loading and error states with retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(
      <OfferCard
        offer={umnOffer}
        state={{ status: "loading", key: "k" }}
        onEdit={vi.fn()}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("Building plan with GradBuddy")).toBeInTheDocument();

    rerender(
      <OfferCard
        offer={umnOffer}
        state={{
          status: "error",
          key: "k",
          error: "All solvers were busy.",
          statusCode: 503,
        }}
        onEdit={vi.fn()}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("Could not build this plan")).toBeInTheDocument();
    expect(screen.getByText("All solvers were busy.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
