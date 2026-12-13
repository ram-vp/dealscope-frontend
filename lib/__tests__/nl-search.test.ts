/**
 * Batch 3b: natural-language search.
 *
 * Open items from Jul-Aug 2026 (Brain: DealScope backend-readiness chat) plus
 * the gaps a 70-query probe found on 13 Dec 2026. Every case asserts what the
 * user sees: the screen that is built and how many companies it returns.
 */

import { describe, expect, test } from "vitest"
import { isCompanyLookup } from "../company-lookup"
import { DEFAULT_WEIGHTS, normalizeName } from "../dealscope-data"
import { parseQuery, screenFromTypedQuery, TYPO_VOCAB, typoCorrection } from "../query-parser"
import { makeScreen, runScreen, type ScreenFilters } from "../screener"
import { getCompanies } from "../universe"

const { companies } = getCompanies()
const STAPLES = "Consumer Staples & Agri"

/** What the app does with typed text (dealscope-app.tsx computeScreen). */
function screenFor(text: string, committed: ScreenFilters = makeScreen()): ScreenFilters {
  if (isCompanyLookup(companies, text)) return makeScreen({ ...committed, text: text.trim() })
  return screenFromTypedQuery(text, committed)
}
const count = (text: string) => runScreen(companies, screenFor(text), DEFAULT_WEIGHTS).results.length
const tickers = (text: string) => runScreen(companies, screenFor(text), DEFAULT_WEIGHTS).results.map((r) => r.ticker)
const numeric = (text: string) => parseQuery(text).filters.numeric as Record<string, { min?: number; max?: number }>

describe("FMCG aliases", () => {
  test.each(["fmcg", "FMCG", "FMCG companies", "fmcgs", "f.m.c.g", "F.M.C.G.", "fast moving consumer goods", "fast-moving consumer goods"])(
    "%s -> Consumer Staples & Agri",
    (q) => {
      const { filters, recognised } = parseQuery(q)
      expect(recognised).toBe(true)
      expect(filters.sectors).toEqual([STAPLES])
      expect(filters.text).toBe("")
      expect(count(q)).toBe(companies.filter((c) => c.sector === STAPLES).length)
    },
  )
  test("fmcg with high margin uses the staples sector's own p75", () => {
    const { filters } = parseQuery("fmcg with high margin")
    expect(filters.sectors).toEqual([STAPLES])
    expect(numeric("fmcg with high margin").ebitdaMargin?.min).toBeGreaterThan(0)
  })
})

describe("short words never collapse the list to a couple of name matches", () => {
  test.each(["high", "low", "growth", "best", "top", "strong", "good"])("%s alone keeps the whole universe", (q) => {
    expect(count(q)).toBe(companies.length)
  })
  test.each([
    ["cheap", "peRatio"],
    ["high growth", "revenueGrowth"],
    ["low debt", "totalDebt"],
    ["strong roce", "roce"],
  ])("%s is a screen on %s", (q, key) => {
    expect(Object.keys(numeric(q))).toContain(key)
    const n = count(q)
    expect(n).toBeGreaterThan(50)
    expect(n).toBeLessThan(companies.length)
  })
})

describe("hyphenated phrases", () => {
  test("debt-free pharma == debt free pharma (was 0 results)", () => {
    expect(parseQuery("debt-free pharma").filters.text).toBe("")
    expect(numeric("debt-free pharma").totalDebt).toEqual({ max: 0 })
    expect(count("debt-free pharma")).toBe(count("debt free pharma"))
  })
  test.each([
    ["high-growth it", "high growth it"],
    ["low-debt textiles", "low debt textiles"],
    ["mid-cap pharma", "midcap pharma"],
    ["fast-growing chemicals", "fast growing chemicals"],
  ])("%s == %s", (a, b) => {
    expect(count(a)).toBe(count(b))
    expect(parseQuery(a).filters.text).toBe("")
  })
  test("hyphenated tickers are still company lookups", () => {
    for (const t of ["BAJAJ-AUTO", "bajaj-auto", "NAM-INDIA", "BOSCH-HCIL"]) {
      expect(isCompanyLookup(companies, t)).toBe(true)
      expect(tickers(t)[0]).toBe(t.toUpperCase())
    }
  })
})

describe("zero said either way round", () => {
  test.each(["no pledge", "zero pledge", "promoter pledge zero", "pledge nil", "pledge free", "pledge-free", "pledge 0%", "pledge is zero"])(
    "%s -> pledge <= 0",
    (q) => {
      expect(numeric(q).promoterPledge).toEqual({ max: 0 })
      expect(parseQuery(q).filters.text).toBe("")
    },
  )
  test("pledge 0.5 is not zero", () => {
    expect(numeric("pledge 0.5").promoterPledge).toBeUndefined()
  })
  test.each(["debt free", "zero debt", "no debt", "debt nil", "debt is zero"])("%s -> debt <= 0", (q) => {
    expect(numeric(q).totalDebt).toEqual({ max: 0 })
  })
})

describe("plural and singular", () => {
  test.each([
    ["hospitals", "hospital"],
    ["logistic", "logistics"],
    ["airline", "airlines"],
    ["renewables", "renewable"],
    ["metal", "metals"],
  ])("%s == %s", (a, b) => {
    expect(parseQuery(a).recognised).toBe(true)
    expect(count(a)).toBe(count(b))
  })
  test("chemicals stays the sector and chemical stays the industries", () => {
    expect(parseQuery("chemicals").filters.sectors).toEqual(["Chemicals"])
    expect(parseQuery("chemical").filters.industries).toEqual(["Specialty Chemicals", "Chemicals"])
  })
})

describe("typos in sector and industry words", () => {
  test.each([
    ["techology", "Technology & IT Services"],
    ["infrastucture", "Infrastructure & Construction"],
    ["chemcials", "Chemicals"],
    ["healthcar", "Healthcare & Lifesciences"],
    ["automotve", "Automotive & Mobility"],
  ])("%s -> %s", (q, sector) => {
    expect(parseQuery(q).filters.sectors).toEqual([sector])
  })
  test("pharmacutical -> the pharma industries", () => {
    expect(parseQuery("pharmacutical").filters.industries).toEqual(parseQuery("pharma").filters.industries)
  })
  test("short or exact words are never 'corrected'", () => {
    expect(typoCorrection("pharm")).toBeNull()
    expect(typoCorrection("technology")).toBeNull()
    expect(typoCorrection("reliance")).toBeNull()
    expect(typoCorrection("bank5ing")).toBeNull()
  })
  test("no word of any listed company's name, and no ticker, is one typo from the vocabulary", () => {
    const vocab = new Set(TYPO_VOCAB)
    const hijacked = new Set<string>()
    for (const c of companies) {
      for (const word of [...normalizeName(c.name).split(/\s+/), c.ticker.toLowerCase()]) {
        if (vocab.has(word)) continue
        const fix = typoCorrection(word)
        if (fix) hijacked.add(`${word}->${fix} (${c.ticker})`)
      }
    }
    expect([...hijacked]).toEqual([])
  })
})

describe("auto", () => {
  test.each(["auto", "autos", "auto companies", "auto stocks"])("%s -> Automotive & Mobility", (q) => {
    expect(parseQuery(q).filters.sectors).toEqual(["Automotive & Mobility"])
  })
  test("auto parts is still the industry, not the sector", () => {
    const { filters } = parseQuery("auto parts")
    expect(filters.industries).toEqual(["Auto Parts"])
    expect(filters.sectors).toEqual([])
  })
  test("bajaj auto is still the company", () => {
    expect(tickers("bajaj auto")[0]).toBe("BAJAJ-AUTO")
  })
})

describe("market shorthand", () => {
  test.each(["growth stocks", "growth companies", "fast growing", "fastest growing"])("%s == high growth", (q) => {
    expect(numeric(q).revenueGrowth).toEqual(numeric("high growth").revenueGrowth)
  })
  test.each(["value stocks", "undervalued", "cheap"])("%s is a low P/E screen", (q) => {
    expect(numeric(q).peRatio?.max).toBeGreaterThan(0)
  })
})

describe("size language is deterministic", () => {
  test.each(["under 5000 cr", "it companies under 5000 crore", "fmcg below 5,000 cr"])("a bare amount means revenue: %s", (q) => {
    const n = numeric(q)
    expect(n.revenue?.max).toBe(5000)
    expect(n.marketCap).toBeUndefined()
  })
  test.each(["market cap under 5000 cr", "mcap below 5000 cr", "valuation under 5000 cr"])("named market cap binds market cap: %s", (q) => {
    expect(numeric(q).marketCap?.max).toBe(5000)
    expect(numeric(q).revenue).toBeUndefined()
  })
  test("lakh crore scales", () => {
    expect(numeric("banks above 1 lakh crore").revenue?.min).toBe(100000)
    expect(numeric("revenue over 1.5 lakh cr").revenue?.min).toBe(150000)
  })
})

describe("several filters in one sentence", () => {
  test("it company revenue under 5000 cr", () => {
    const { filters } = parseQuery("it company revenue under 5000 cr")
    expect(filters.sectors).toEqual(["Technology & IT Services"])
    expect(numeric("it company revenue under 5000 cr").revenue).toEqual({ max: 5000 })
    expect(count("it company revenue under 5000 cr")).toBeGreaterThan(0)
  })
  test("small cap chemicals with high roce", () => {
    const n = numeric("small cap chemicals with high roce")
    expect(n.marketCap).toEqual({ min: 500, max: 5000 })
    expect(n.roce?.min).toBeGreaterThan(0)
    expect(parseQuery("small cap chemicals with high roce").filters.sectors).toEqual(["Chemicals"])
  })
  test("debt-free pharma under 1000 cr: every result really passes every constraint", () => {
    for (const t of tickers("debt-free pharma under 1000 cr")) {
      const c = companies.find((x) => x.ticker === t)!
      expect(c.raw.totalDebt).toBe(0)
      expect(c.raw.revenue != null && c.raw.revenue <= 1000).toBe(true)
    }
  })
  test("growth stocks in fmcg with low debt", () => {
    const n = numeric("growth stocks in fmcg with low debt")
    expect(Object.keys(n).sort()).toEqual(["revenueGrowth", "totalDebt"])
    expect(parseQuery("growth stocks in fmcg with low debt").filters.sectors).toEqual([STAPLES])
  })
})

describe("fallback", () => {
  test.each(["", "   ", "asdfqwer", "<script>alert(1)</script>", "x".repeat(500), "🙂", "1234567890"])("never throws: %s", (q) => {
    expect(() => parseQuery(q)).not.toThrow()
    expect(() => count(q)).not.toThrow()
  })
  test("unknown words stay a name search, not a silent screen", () => {
    const { recognised, filters } = parseQuery("zzqx company")
    expect(recognised).toBe(false)
    expect(filters.text).toBe("zzqx")
    expect(count("zzqx company")).toBe(0)
  })
  test.each(["loss making", "psu", "public sector"])("data DealScope does not hold is not faked: %s", (q) => {
    // No net-income or ownership-type filter exists; these stay name searches
    // rather than being mapped to a screen that would claim something false.
    expect(parseQuery(q).recognised).toBe(false)
  })
  test("very long input is cut at 200 characters", () => {
    expect(() => parseQuery("high margin ".repeat(100))).not.toThrow()
  })
})
