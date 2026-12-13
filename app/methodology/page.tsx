import Link from "next/link"
import { FUNDAMENTALS_AS_OF, PRICES_AS_OF } from "@/components/dealscope/data-freshness"
import {
  Chapter,
  DataTable,
  Formula,
  InfoHero,
  InfoPage,
  NextSteps,
  Note,
  Prose,
} from "@/components/site/info-page"
import datasetMeta from "@/data/dataset-meta.json"
import { ELEVATED_PLEDGE_PCT } from "@/lib/ownership-badges"
import { pageMetadata } from "@/lib/seo"
import { getCompanies } from "@/lib/universe"

const { companies, sectors } = getCompanies()
const OPERATING = sectors
  .filter((s) => s.name.toLowerCase() !== "unclassified")
  .sort((a, b) => b.count - a.count)
const UNPLEDGED_SHARE = Math.round(
  (companies.filter((c) => c.raw.promoterPledge === 0).length / companies.length) * 100,
)

export const metadata = pageMetadata({
  path: "/methodology",
  title: "Methodology",
  description:
    "How DealScope builds its NSE universe, scores companies against sector peers, derives indicative valuation ranges from listed-peer multiples, and where its data comes from.",
})

const CONTENTS = [
  { id: "universe", label: "Universe and coverage" },
  { id: "sectors", label: "Sector taxonomy" },
  { id: "scoring", label: "Composite score" },
  { id: "valuation", label: "Valuation ranges" },
  { id: "ownership", label: "Ownership and pledge" },
  { id: "deals", label: "Precedent deals" },
  { id: "sources", label: "Data sources" },
  { id: "limits", label: "Known limits" },
]

export default function MethodologyPage() {
  return (
    <InfoPage name="Methodology" path="/methodology">
      <InfoHero
        section={["Methodology"]}
        title="How the numbers are made"
        lede="Every score, range and flag on DealScope is arithmetic on public data. This page sets out each calculation, where its inputs come from, and what it cannot tell you."
        meta={
          <>
            Prices as of {PRICES_AS_OF} · Fundamentals as of {FUNDAMENTALS_AS_OF}
          </>
        }
        contents={CONTENTS}
      />

      <Chapter
        id="universe"
        index={1}
        label="Universe"
        title="NSE-listed companies"
        kicker={`${companies.length.toLocaleString("en-IN")} companies`}
        display
      >
        <Prose>
          <p>
            DealScope covers NSE-listed companies with enough reported data to score; companies with incomplete data
            are left out. Share prices and market capitalisation refresh after each
            trading day (latest: <strong>{PRICES_AS_OF}</strong>). Fundamentals are trailing quarterly and annual figures
            from the latest pull (latest: <strong>{FUNDAMENTALS_AS_OF}</strong>).
          </p>
        </Prose>
        <Note title={`${datasetMeta.unclassified_count} unclassified companies`}>
          Companies without a verified primary sector stay searchable by name and ticker, but get no score and no peer
          valuation. They are not scored against a made-up sector.
        </Note>
      </Chapter>

      <Chapter
        id="sectors"
        index={2}
        label="Taxonomy"
        title={`${OPERATING.length} sectors, then industry groups`}
        kicker="Peers are businesses that compete"
        display
      >
        <Prose>
          <p>
            A port and a packaging mill are not peers. Every classified company sits in one operating sector and one
            industry group beneath it, and every percentile is computed among companies in the same sector.
          </p>
        </Prose>
        <ul className="grid grid-cols-1 sm:grid-cols-2 border-t border-border/50" aria-label="Sectors and company counts">
          {OPERATING.map((sector) => (
            <li
              key={sector.name}
              className="flex items-baseline justify-between gap-4 border-b border-border/40 py-3 sm:odd:pr-6 sm:even:pl-6"
            >
              <span className="font-sans text-base text-foreground/85">{sector.name}</span>
              <span className="font-mono text-sm tabular-nums text-muted-foreground">{sector.count}</span>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter
        id="scoring"
        index={3}
        label="Scoring"
        title="Four factors, one score"
        kicker="0 to 100, relative to sector peers"
        display
      >
        <Prose>
          <p>
            Each company is ranked on four factors against its sector&apos;s distribution. The percentiles (0 to 100) are
            combined into a weighted composite score.
          </p>
        </Prose>
        <Formula note="At least two factors must be present. Weights start at 25% each and can be changed with the sliders in the screener.">
          Score = Σ(wᵢ × Percentileᵢ) ÷ Σ(w available)
        </Formula>
        <DataTable
          caption="The four scoring factors"
          columns={["Factor", "Measures", "Better when"]}
          widths={["26%", "52%", "22%"]}
          rows={[
            ["Revenue growth", "Year-on-year sales growth", "Higher"],
            ["EBITDA margin", "EBITDA ÷ revenue", "Higher"],
            ["ROCE", "EBIT ÷ capital employed", "Higher"],
            ["Debt health", "Net debt ÷ EBITDA. Not scored for financial services.", "Lower"],
          ]}
        />
        <Prose>
          <p>
            A factor with no data is dropped and the remaining weights are rescaled, so a missing number never counts as
            zero.
          </p>
        </Prose>
      </Chapter>

      <Chapter
        id="valuation"
        index={4}
        label="Valuation"
        title="Indicative ranges from listed peers"
        kicker="25th to 75th percentile sector multiples"
        display
      >
        <Prose>
          <p>
            Each company gets an indicative range: the 25th to 75th percentile trading multiples of listed peers in its
            sector, applied to the company&apos;s own earnings. These are ranges for context, not price targets or
            transaction valuations.
          </p>
        </Prose>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="border border-border/60 bg-card/30 p-5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">EV / EBITDA bridge</h3>
            <ul className="mt-4 space-y-2 font-mono text-sm leading-relaxed text-foreground/90">
              <li>Implied EV = EBITDA × sector P25–P75 EV/EBITDA</li>
              <li>Implied equity = implied EV − total debt</li>
            </ul>
            <p className="mt-4 border-t border-border/40 pt-3 font-sans text-sm leading-relaxed text-muted-foreground">
              If debt exceeds EV, equity value is floored at ₹0.
            </p>
          </div>
          <div className="border border-border/60 bg-card/30 p-5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
              Trailing P / E
            </h3>
            <ul className="mt-4 space-y-2 font-mono text-sm leading-relaxed text-foreground/90">
              <li>Implied equity = net income × sector P25–P75 P/E</li>
              <li>Requires net income above zero</li>
            </ul>
            <p className="mt-4 border-t border-border/40 pt-3 font-sans text-sm leading-relaxed text-muted-foreground">
              If net income is zero or negative, the P/E range shows N/A.
            </p>
          </div>
        </div>
      </Chapter>

      <Chapter
        id="ownership"
        index={5}
        label="Ownership"
        title="Promoter stake and pledge"
        kicker="Who controls the shares decides the deal"
        display
      >
        <Prose>
          <p>
            Ownership decides whether a deal is feasible. Each company shows promoter holding, promoter shares pledged,
            and the estimated free float.
          </p>
        </Prose>
        <figure className="border border-border/60 bg-card/30 p-5 sm:p-6">
          <figcaption className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Illustrative example
          </figcaption>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {[
              ["Promoter stake", "62.4%"],
              ["Promoter pledge", "0.0%"],
              ["Free float", "37.6%"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1 font-[family-name:var(--font-bebas)] text-3xl sm:text-4xl leading-none tabular-nums text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex h-2 w-full overflow-hidden bg-border/40" aria-hidden="true">
            <div className="h-full w-[62.4%] bg-accent" />
            <div className="h-full w-[37.6%] bg-foreground/25" />
          </div>
        </figure>
        <Prose>
          <p>
            About {UNPLEDGED_SHARE}% of NSE companies have no promoter shares pledged. An amber chip marks any company
            whose promoter pledge exceeds {ELEVATED_PLEDGE_PCT}%.
          </p>
        </Prose>
      </Chapter>

      <Chapter
        id="deals"
        index={6}
        label="Precedent deals"
        title={`${datasetMeta.deal_count.toLocaleString("en-IN")} Indian deals, kept apart`}
        kicker="Historical transactions, 2006 to 2025"
        display
      >
        <Prose>
          <p>
            Trading multiples are what the market pays today. Precedent deals are what buyers paid. DealScope keeps them
            in separate tables and never blends them into one multiple.
          </p>
          <p>
            The {datasetMeta.deal_count} transactions come from public disclosures only. They are shown as context for a
            sector and do not change any score or trading-multiple range.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="sources" index={7} label="Data sources" title="Where each number comes from" display>
        <DataTable
          caption="Data sources and how often each refreshes"
          columns={["Data", "Source", "Updated"]}
          widths={["28%", "38%", "34%"]}
          rows={[
            ["Share price and market cap", "Yahoo Finance", "After each trading day"],
            ["Fundamentals", "Yahoo Finance", "In batches; the pull date is in the header"],
            ["Promoter holding", "Yahoo Finance insider holding, used as a proxy", "With fundamentals"],
            ["Promoter pledge", "NSE disclosures", "Less often than other fields"],
            ["Precedent deals", "Hand-compiled from public disclosures", "Fixed set, 2006 to 2025"],
            ["Company summaries", "Written by AI from public information", "Generated once; may be dated"],
          ]}
        />
      </Chapter>

      <Chapter
        id="limits"
        index={8}
        label="Known limits"
        title="What the numbers can't tell you"
        kicker="Check every figure before relying on it"
        display
        last
      >
        <Prose>
          <ul>
            <li>Yahoo Finance data can be late or wrong.</li>
            <li>
              Fundamentals are trailing figures as of the pull date, which is not the date of the financial statements.
            </li>
            <li>
              Promoter holding is a proxy and can differ from the shareholding pattern filed with the exchange.
            </li>
            <li>The deal set is incomplete, and one transaction can appear in more than one annual report.</li>
            <li>AI-written company summaries may be dated or wrong.</li>
            <li>News and filings are matched to companies by name, so some will be irrelevant.</li>
          </ul>
          <p>
            Verify figures against the company&apos;s own filings. The <Link href="/disclaimer">disclaimer</Link> explains
            what DealScope is not.
          </p>
        </Prose>
      </Chapter>

      <NextSteps
        links={[
          { href: "/", label: "Open the screener", description: "Put the method to work" },
          { href: "/about", label: "About DealScope", description: "Why it exists and who builds it" },
        ]}
      />
    </InfoPage>
  )
}
