import { test, expect, type Page } from "@playwright/test";
import {
  CARLETON_PLAN,
  COLLEGES,
  ECONOMICS_MAJORS,
  MACALESTER_PLAN,
  NO_PLAN,
  UMN_PLAN,
} from "../tests/fixtures/plans";
import type { PlanAnswer } from "../lib/types";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const UMN_WITH_AWARD: PlanAnswer = {
  ...UMN_PLAN,
  result: { ...UMN_PLAN.result, total_borrowed: 8752.28, total_cost: 9047.37 },
  headline: {
    ...UMN_PLAN.headline,
    kind: "plan",
    total_borrowed: 8752.28,
    repayment_months: 8,
    monthly_payment: 1237.4,
  },
  explanation: {
    ...UMN_PLAN.explanation,
    title: "Borrow $8,752. Repay $9,047 after you graduate. Debt-free by 2032.",
    lead: "We suggest you pay ~$1,240 a month, which is more than the ~$110 minimum. That saves $3,017.",
  },
};

interface MockOptions {
  failFirst?: boolean;
  replaceMacalesterWithNoPlan?: boolean;
}

async function mockApis(
  page: Page,
  options: MockOptions = {},
): Promise<{
  planRequests: Array<{ profile: Record<string, unknown>; offer: Record<string, unknown> }>;
}> {
  const planRequests: Array<{
    profile: Record<string, unknown>;
    offer: Record<string, unknown>;
  }> = [];
  let failedOnce = false;
  let sawFirstPlanRequest = false;

  await page.route(
    (url) => url.pathname.endsWith("/majors"),
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ majors: ECONOMICS_MAJORS }),
      });
    },
  );

  await page.route(
    (url) => url.pathname === "/api/colleges",
    async (route) => {
      const url = new URL(route.request().url());
      const q = (url.searchParams.get("q") ?? "").toLowerCase();
      const state = (url.searchParams.get("state") ?? "").toUpperCase();
      let matches = COLLEGES;
      if (state) matches = matches.filter((college) => college.state === state);
      if (q) {
        matches = matches.filter((college) =>
          `${college.name} ${college.short_name ?? ""} ${college.city ?? ""}`
            .toLowerCase()
            .includes(q),
        );
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ colleges: matches }),
      });
    },
  );

  await page.route(
    (url) => url.pathname === "/api/plan",
    async (route) => {
      const body = route.request().postDataJSON() as {
        profile: Record<string, unknown>;
        offer: {
          collegeId: string;
          scholarships?: unknown[];
          [key: string]: unknown;
        };
      };
      planRequests.push(body);
      sawFirstPlanRequest = true;

      if (options.failFirst && !failedOnce && body.offer.collegeId === "174066") {
        failedOnce = true;
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            error: "All solvers were busy.",
            reason: "overloaded",
            retry_after: 3,
          }),
        });
        return;
      }

      let plan: PlanAnswer;
      if (body.offer.collegeId === "174066") {
        plan =
          body.offer.scholarships && body.offer.scholarships.length > 0
            ? UMN_WITH_AWARD
            : UMN_PLAN;
      } else if (body.offer.collegeId === "173258") {
        plan = CARLETON_PLAN;
      } else if (
        options.replaceMacalesterWithNoPlan &&
        body.offer.collegeId === "173902"
      ) {
        plan = NO_PLAN;
      } else {
        plan = MACALESTER_PLAN;
      }

      const sourcePlan =
        body.offer.collegeId === "173258"
          ? CARLETON_PLAN
          : body.offer.collegeId === "174066"
            ? UMN_WITH_AWARD
            : MACALESTER_PLAN;
      if (
        options.replaceMacalesterWithNoPlan &&
        body.offer.collegeId === "173902"
      ) {
        plan = NO_PLAN;
      } else {
        plan = {
          ...plan,
          context: {
            ...sourcePlan.context,
            college_id: String(body.offer.collegeId),
            college_name: plan.context?.college_name,
          },
        };
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          plan,
          meta: { calls: 1, usedEstimatedAid: false },
        }),
      });
    },
  );

  return { planRequests };
}

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
}

test("landing page loads a live sample, compares offers, and shares the result", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await mockApis(page);

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /the college offer is real/i }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: /see a live sample/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 3 plans updated", {
    timeout: 15000,
  });
  await expect(page.locator('[data-testid^="offer-card-"]')).toHaveCount(3);
  await expect(
    page.getByRole("heading", { name: "3 offers, one clear picture." }),
  ).toBeVisible();
  await expect(page.locator(".badge", { hasText: "Lowest borrowing" })).toBeVisible();
  await expect(page.locator(".insight-card")).toHaveCount(3);
  await expect(page.locator(".insight-card").first()).toContainText("Carleton");

  await page.getByRole("tab", { name: "Monthly" }).click();
  await expect(
    page.getByRole("heading", { name: "Lowest fixed monthly payment" }),
  ).toBeVisible();
  await expect(page.locator(".chart-value").filter({ hasText: "$225/mo" })).toBeVisible();

  await page.getByRole("tab", { name: "Aid / yr" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Estimated aid and scholarships per year",
    }),
  ).toBeVisible();
  await expect(page.locator(".chart-value").filter({ hasText: "$89,716" })).toBeVisible();

  const umnCard = page.locator('[data-testid="offer-card-sample-umn"]');
  await umnCard.getByRole("button", { name: /why this plan/i }).click();
  await expect(umnCard.getByText("From GradBuddy")).toBeVisible();
  await expect(umnCard.getByRole("columnheader", { name: "Borrowed" })).toBeVisible();
  await expect(umnCard.getByRole("link", { name: /open gradbuddy plan/i })).toHaveAttribute(
    "href",
    /gradbuddy\.io\/undergrad-planner\?plan=/,
  );

  await page.getByRole("button", { name: /^share$/i }).click();
  await expect(page.locator(".toast")).toContainText(/Share link copied/i);
  const sharedUrl = await page.evaluate(() => navigator.clipboard.readText());
  expect(sharedUrl).toContain("?s=");

  const secondPage = await page.context().newPage();
  await mockApis(secondPage);
  await secondPage.goto(sharedUrl);
  await expect(secondPage.locator(".results-status")).toContainText(
    "All 3 plans updated",
    { timeout: 15000 },
  );
  await expect(secondPage.locator('[data-testid^="offer-card-"]')).toHaveCount(3);

  expect(pageErrors).toEqual([]);
});

test("editing an offer adds an outside scholarship and reruns the plan", async ({
  page,
}) => {
  const { planRequests } = await mockApis(page);
  await page.goto("/");
  await page.getByRole("button", { name: /see a live sample/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 3 plans updated", {
    timeout: 15000,
  });

  const umnCard = page.locator('[data-testid="offer-card-sample-umn"]');
  await expect(umnCard.locator(".offer-main strong")).toHaveText("$28,752");

  await umnCard.getByRole("button", { name: /edit offer/i }).click();
  const drawer = page.locator(".plan-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("heading", { name: "Edit this offer" })).toBeVisible();

  await drawer.getByRole("button", { name: /add award/i }).click();
  await drawer.getByPlaceholder("e.g. Rotary Club scholarship").fill("Rotary Club scholarship");
  await drawer.getByPlaceholder("2000").fill("5000");
  await drawer.getByRole("button", { name: /apply changes/i }).click();
  await expect(drawer.getByRole("heading", { name: /3 offers ready to compare/i })).toBeVisible();
  await expect(drawer.getByText("1 outside award")).toBeVisible();

  await drawer.getByRole("button", { name: /save comparison/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 3 plans updated", {
    timeout: 15000,
  });
  await expect(umnCard.locator(".offer-main strong")).toHaveText("$8,752");
  await expect(umnCard).toContainText("1 outside award");

  const withScholarship = planRequests.find(
    (request) =>
      request.offer.collegeId === "174066" &&
      Array.isArray(request.offer.scholarships) &&
      request.offer.scholarships.length === 1,
  );
  expect(withScholarship?.offer.scholarships).toEqual([
    { name: "Rotary Club scholarship", amount: 5000, is_recurring: true },
  ]);
  expect(withScholarship?.profile).toMatchObject({
    homeState: "MN",
    familyIncome: 52000,
  });
});

test("builds a comparison from scratch with the drawer", async ({ page }) => {
  const { planRequests } = await mockApis(page);
  await page.goto("/");

  await page.getByRole("button", { name: /build my comparison/i }).click();
  const drawer = page.locator(".plan-drawer");
  await expect(drawer.getByRole("heading", { name: "Tell us who the plan is for" })).toBeVisible();
  await expect(drawer.getByLabel("Household income, before taxes")).toHaveValue("52000");

  await drawer.getByLabel("Home state").selectOption("WI");
  await drawer.getByLabel("Household income, before taxes").fill("64000");
  await drawer.getByLabel("Family contribution").fill("1000");
  await drawer.getByLabel("Student contribution").fill("2000");
  await drawer.getByRole("button", { name: /continue to offers/i }).click();

  await expect(drawer.getByRole("heading", { name: "Add a college offer" })).toBeVisible();
  await expect(drawer.getByText("Wisconsin")).toBeVisible();
  const collegeInput = drawer.getByPlaceholder(/start typing a college name/i);
  await expect(drawer.getByRole("option", { name: /Carleton College/i })).toBeVisible();
  await collegeInput.fill("Carleton");
  await drawer.getByRole("option", { name: /Carleton College/i }).click();

  await expect(drawer.locator(".selected-entity")).toContainText("Carleton College");
  await drawer.getByRole("option", { name: /^Economics/i }).click();
  await drawer.getByRole("button", { name: /add this offer/i }).click();
  await expect(drawer.getByText("1 offer ready to compare")).toBeVisible();

  await drawer.getByRole("button", { name: /save comparison/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 1 plan updated", {
    timeout: 15000,
  });
  await expect(
    page.getByRole("heading", { name: "Your offer, turned into a real plan." }),
  ).toBeVisible();
  await expect(page.locator('[data-testid^="offer-card-"]')).toHaveCount(1);
  await expect(page.locator(".offer-card")).toContainText("Carleton College");
  await expect(page.locator(".profile-card")).toContainText("Wisconsin");
  await expect(page.locator(".profile-card")).toContainText("$64,000");

  expect(planRequests).toHaveLength(1);
  expect(planRequests[0].profile).toEqual({
    homeState: "WI",
    familyIncome: 64000,
    parentContribution: 1000,
    studentContribution: 2000,
  });
  expect(planRequests[0].offer).toMatchObject({
    collegeId: "173258",
    major: "45.06",
    degreeType: "bachelors",
    housing: "on_campus",
    scholarships: [],
  });
});

test("recovers from a temporary solver error with retry", async ({ page }) => {
  await mockApis(page, { failFirst: true });
  await page.goto("/");
  await page.getByRole("button", { name: /see a live sample/i }).click();

  const umnCard = page.locator('[data-testid="offer-card-sample-umn"]');
  await expect(umnCard).toContainText("Could not build this plan", {
    timeout: 15000,
  });
  await expect(umnCard).toContainText("All solvers were busy.");
  await expect(page.locator(".results-status")).toContainText("2 plans ready. 1 need attention.");
  await expect(page.locator('[data-testid="offer-card-sample-carleton"]')).toContainText(
    "$19,265",
  );

  await umnCard.getByRole("button", { name: /try again/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 3 plans updated", {
    timeout: 15000,
  });
  await expect(umnCard.locator(".offer-main strong")).toHaveText("$28,752");
});

test("shows a warning insight for an offer without a workable plan", async ({ page }) => {
  await mockApis(page, { replaceMacalesterWithNoPlan: true });
  await page.goto("/");
  await page.getByRole("button", { name: /see a live sample/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 3 plans updated", {
    timeout: 15000,
  });

  const macCard = page.locator('[data-testid="offer-card-sample-macalester"]');
  await expect(macCard).toContainText("Needs attention");
  await expect(macCard.getByText("$2,126/mo")).toBeVisible();
  await macCard.getByRole("button", { name: /why this plan/i }).click();
  await expect(macCard.getByText("Ways to close the gap")).toBeVisible();

  await expect(page.locator(".insight-card").first()).toContainText(
    "does not have a workable plan yet",
  );
  await expect(page.locator(".chart-noplan")).toHaveCount(1);
});

test("mobile layout has no horizontal overflow on landing and results", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApis(page);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /the college offer is real/i }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: /see a live sample/i }).click();
  await expect(page.locator(".results-status")).toContainText("All 3 plans updated", {
    timeout: 15000,
  });
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: /edit plan/i }).click();
  await expect(page.locator(".plan-drawer")).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
