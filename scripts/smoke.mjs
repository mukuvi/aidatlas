#!/usr/bin/env node
// Live smoke test for a deployed AidAtlas instance.
// Usage: npm run smoke -- https://aidatlas-seven.vercel.app

const baseUrl = (
  process.argv[2] ||
  process.env.SMOKE_URL ||
  "http://127.0.0.1:3000"
).replace(/\/$/, "");

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Smoke check failed: ${message}`);
  }
}

async function getJson(path, init) {
  const response = await fetch(`${baseUrl}${path}`, init);
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { response, body };
}

async function main() {
  console.log(`Smoke testing ${baseUrl}`);

  const home = await fetch(`${baseUrl}/`);
  assert(home.status === 200, `home page returned ${home.status}`);
  const html = await home.text();
  assert(html.includes("AidAtlas"), "home page HTML is missing the AidAtlas title");
  console.log("PASS home page: 200");

  const health = await getJson("/api/health");
  assert(health.response.status === 200, `health returned ${health.response.status}`);
  assert(health.body?.ok === true, "GradBuddy health is not ok");
  console.log(
    `PASS health: ${health.body.status}, GradBuddy ${health.body.upstream?.version ?? "unknown"}`,
  );

  const colleges = await getJson("/api/colleges?q=Carleton");
  assert(colleges.response.status === 200, `college lookup returned ${colleges.response.status}`);
  assert(
    colleges.body?.colleges?.some((college) => college.name === "Carleton College"),
    "Carleton College was not returned by college search",
  );
  console.log("PASS college search: Carleton College found");

  const majors = await getJson(
    "/api/colleges/174066/majors?degree_type=bachelors",
  );
  assert(majors.response.status === 200, `major lookup returned ${majors.response.status}`);
  assert(
    majors.body?.majors?.some((major) => major.cip_code === "45.06"),
    "Economics was not returned for the University of Minnesota",
  );
  console.log("PASS major lookup: Economics found");

  const plan = await getJson("/api/plan", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "198.51.100.23",
    },
    body: JSON.stringify({
      profile: {
        homeState: "MN",
        familyIncome: 52000,
        parentContribution: 2500,
        studentContribution: 3000,
      },
      offer: {
        collegeId: "174066",
        major: "45.06",
        degreeType: "bachelors",
        housing: "on_campus",
        scholarships: [],
      },
    }),
  });
  assert(plan.response.status === 200, `plan request returned ${plan.response.status}`);
  assert(
    plan.body?.plan?.explanation?.title?.includes("Borrow"),
    "plan response is missing the GradBuddy explanation",
  );
  assert(
    typeof plan.body?.plan?.link?.url === "string" &&
      plan.body.plan.link.url.includes("gradbuddy.io"),
    "plan response is missing the signed GradBuddy link",
  );
  console.log(`PASS plan: ${plan.body.plan.explanation.title}`);
  console.log("All smoke checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
