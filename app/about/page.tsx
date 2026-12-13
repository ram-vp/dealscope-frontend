import type React from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Chapter, InfoHero, InfoPage } from "@/components/site/info-page"
import datasetMeta from "@/data/dataset-meta.json"
import { pageMetadata } from "@/lib/seo"
import { SITE } from "@/lib/site"
import { getCompanies } from "@/lib/universe"

const { companies, sectors } = getCompanies()
const OPERATING_SECTORS = sectors.filter((s) => s.name.toLowerCase() !== "unclassified").length

export const metadata = pageMetadata({
  path: "/about",
  title: "About",
  description:
    "DealScope scores NSE-listed companies against their own sector. Why it exists, the rules it follows, and the details behind it.",
})

const FIGURES = [
  { value: companies.length.toLocaleString("en-IN"), label: "Companies" },
  { value: String(OPERATING_SECTORS), label: "Sectors" },
  { value: datasetMeta.deal_count.toLocaleString("en-IN"), label: "Precedent deals" },
  { value: "4", label: "Scoring factors" },
]

const PRINCIPLES = [
  {
    term: "Relative",
    body: "Each factor is a percentile inside the company's own sector, never a cutoff applied to the whole market.",
  },
  {
    term: "Honest",
    body: "A missing number stays missing. It drops out of the score and is never filled with zero or an estimate.",
  },
  {
    term: "Open",
    body: "Public data, each figure dated. No account, no paywall, no advertising, no tracking cookies.",
  },
]

const LINK =
  "inline-flex min-h-11 items-center gap-2 text-foreground underline decoration-border underline-offset-[6px] hover:text-accent hover:decoration-accent transition-colors duration-150"

const COLOPHON: { term: string; id?: string; value: React.ReactNode }[] = [
  { term: "Built by", value: `${SITE.builder}, as an independent project` },
  {
    term: "Coverage",
    value: `${companies.length.toLocaleString("en-IN")} NSE-listed companies. Companies with incomplete data are left out.`,
  },
  { term: "Data", value: "Yahoo Finance and NSE disclosures" },
  { term: "Refreshed", value: "Prices after each trading day; fundamentals every quarter" },
  { term: "Built with", value: "Next.js on Vercel, fed by a Python data pipeline" },
  { term: "Price", value: "Free, with no account" },
  {
    term: "Method",
    value: (
      <Link href="/methodology" className={`group ${LINK}`}>
        How the numbers are made
        <ArrowRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </Link>
    ),
  },
  {
    term: "Contact",
    id: "contact",
    value: (
      <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className={`group ${LINK}`}>
        LinkedIn
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ),
  },
]

export default function AboutPage() {
  return (
    <InfoPage name="About" path="/about">
      <InfoHero
        section={["About"]}
        title="About DealScope"
        lede={
          <>
            <span className="block text-2xl sm:text-[2rem] font-medium leading-[1.25] tracking-tight text-foreground text-balance">
              NSE-listed companies, each scored against its own sector.
            </span>
            <span className="mt-5 block text-muted-foreground">
              A 15% margin is ordinary in software and excellent in a factory. DealScope reads each company against the
              peers it actually competes with, the way a deal team screens targets.
            </span>
          </>
        }
      >
        <dl className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-y-8 border-t border-border/50 pt-6 sm:pt-8">
          {FIGURES.map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse gap-2">
              <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{figure.label}</dt>
              <dd className="font-[family-name:var(--font-bebas)] text-5xl sm:text-6xl leading-none tracking-tight text-foreground tabular-nums">
                {figure.value}
              </dd>
            </div>
          ))}
        </dl>
      </InfoHero>

      <Chapter id="approach" index={1} label="Approach" title="Three rules behind every number" display>
        <dl className="border-t border-border/50">
          {PRINCIPLES.map((p) => (
            <div
              key={p.term}
              className="grid grid-cols-1 sm:grid-cols-[9rem_minmax(0,1fr)] gap-x-8 gap-y-2 border-b border-border/40 py-6"
            >
              <dt className="font-[family-name:var(--font-bebas)] text-3xl leading-none tracking-tight text-accent">
                {p.term}
              </dt>
              <dd className="font-sans text-base sm:text-lg leading-relaxed text-foreground/85 text-pretty">{p.body}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter id="colophon" index={2} label="Colophon" title="The details" display last>
        <dl className="border-t border-border/50">
          {COLOPHON.map((row) => (
            <div
              key={row.term}
              id={row.id}
              className="grid grid-cols-1 sm:grid-cols-[9rem_minmax(0,1fr)] gap-x-8 gap-y-1 border-b border-border/40 py-2.5 sm:items-center scroll-mt-24"
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{row.term}</dt>
              <dd className="min-h-11 flex items-center font-sans text-base leading-relaxed text-foreground/90">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </Chapter>
    </InfoPage>
  )
}
