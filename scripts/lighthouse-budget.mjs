// Lighthouse budget against a running production build.
//
//   pnpm build && pnpm start &
//   pnpm lighthouse
//
// Median of three mobile runs. Budgets sit a little under what the site scores
// on a quiet machine, and a miss exits 1 so a real regression shows up locally.
//
// CI runs it with LIGHTHOUSE_ADVISORY=1: the scores go to the job summary and a
// miss is a warning annotation, never a failure. Lighthouse simulates a 4x
// slower CPU from what it measured, so the shared runners' CPU noise moved the
// results page's score by 5-10 points between identical runs (65-72 against a
// budget of 70) and failed PRs and main for no code change.

import { appendFileSync } from "node:fs"
import { launch } from "chrome-launcher"
import lighthouse from "lighthouse"
import { chromium } from "@playwright/test"

const BASE = process.env.BASE_URL ?? "http://localhost:3000"
const ADVISORY = process.env.LIGHTHOUSE_ADVISORY === "1"
const RUNS = 3
const BUDGETS = [
  { path: "/", performance: 85, lcp: 3500 },
  { path: "/?view=results", performance: 70, lcp: 5500 },
  { path: "/about", performance: 85, lcp: 3500 },
]
// Accessibility is below 100 only for the original palette's contrast, kept by the owner's decision.
const FLOORS = { accessibility: 90, "best-practices": 95, seo: 100 }
const MAX_CLS = 0.1

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

async function audit(url) {
  const chrome = await launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ["--headless=new", "--no-sandbox", "--no-first-run"],
  })
  try {
    const { lhr } = await lighthouse(url, { port: chrome.port, logLevel: "error" })
    if (lhr.runtimeError) throw new Error(lhr.runtimeError.message)
    return lhr
  } finally {
    await chrome.kill()
  }
}

/** Chrome occasionally fails to record a trace (NO_NAVSTART). That's not a result. */
async function auditWithRetry(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await audit(url)
    } catch (error) {
      if (attempt === 3) throw error
      console.log(`  retrying ${url}: ${error.message}`)
    }
  }
}

let failed = false
const summary = ["| Page | Check | Median | Budget | |", "|---|---|---|---|---|"]
for (const budget of BUDGETS) {
  const runs = []
  for (let i = 0; i < RUNS; i++) runs.push(await auditWithRetry(BASE + budget.path))
  const score = (id) => Math.round(median(runs.map((run) => run.categories[id].score)) * 100)
  const metric = (id) => median(runs.map((run) => run.audits[id].numericValue))

  const checks = [
    ["performance", score("performance"), ">=", budget.performance],
    ["LCP ms", Math.round(metric("largest-contentful-paint")), "<=", budget.lcp],
    ["TBT ms", Math.round(metric("total-blocking-time")), null, null],
    ["CLS", +metric("cumulative-layout-shift").toFixed(3), "<=", MAX_CLS],
    ...Object.entries(FLOORS).map(([id, floor]) => [id, score(id), ">=", floor]),
  ]
  console.log(budget.path)
  for (const [name, value, op, limit] of checks) {
    const ok = op === null || (op === ">=" ? value >= limit : value <= limit)
    failed ||= !ok
    console.log(`  ${ok ? "ok  " : "MISS"}  ${name} ${value}${op ? ` (${op} ${limit})` : ""}`)
    summary.push(`| \`${budget.path}\` | ${name} | ${value} | ${op ? `${op} ${limit}` : "info"} | ${ok ? "ok" : "miss"} |`)
    if (!ok && ADVISORY) {
      console.log(`::warning title=Lighthouse (advisory)::${budget.path} ${name} ${value}, budget ${op} ${limit}`)
    }
  }
}

if (process.env.GITHUB_STEP_SUMMARY) {
  const heading = ADVISORY
    ? "## Lighthouse (advisory, mobile, median of 3)\n\nShared runners' CPU varies, so a miss here is a prompt to re-measure on a quiet machine, not a failure.\n"
    : "## Lighthouse budget (mobile, median of 3)\n"
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${heading}\n${summary.join("\n")}\n`)
}
process.exit(failed && !ADVISORY ? 1 : 0)
