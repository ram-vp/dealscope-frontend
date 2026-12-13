import Link from "next/link"
import { SlottedDMark } from "@/components/dealscope/dealscope-logo"
import datasetMeta from "@/data/dataset-meta.json"
import { LEGAL_PAGES, PRODUCT_PAGES, SITE } from "@/lib/site"

// The year follows the data, so a rebuild with new prices never shows a stale year.
const YEAR = datasetMeta.prices_as_of.slice(0, 4)

const HEADING = "font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground/80"
const LINK =
  "inline-flex min-h-11 items-center font-sans text-[15px] text-foreground/80 hover:text-accent transition-colors duration-150"

function FooterLinks({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className={HEADING}>{title}</h2>
      <ul className="mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border/60 bg-background px-4 sm:px-6 md:px-12">
      <div className="mx-auto max-w-5xl pt-12 sm:pt-16 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground" aria-label="DealScope home">
              <SlottedDMark className="h-7 w-7 text-accent" />
              <span className="font-[family-name:var(--font-bebas)] text-[1.75rem] leading-none tracking-wide">
                DealScope
              </span>
            </Link>
            <p className="mt-4 max-w-xs font-sans text-[15px] leading-relaxed text-muted-foreground text-pretty">
              {SITE.tagline}
            </p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80">
              Free · No login · No tracking cookies
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <FooterLinks title="Product" links={PRODUCT_PAGES} />
          </div>
          <div className="md:col-span-3">
            <FooterLinks title="Legal" links={LEGAL_PAGES} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border/50 pt-6 md:flex-row md:items-start md:justify-between md:gap-12">
          <p className="max-w-2xl font-sans text-[13px] leading-relaxed text-muted-foreground text-pretty">
            <strong className="font-semibold text-foreground/85">Not investment advice.</strong> {SITE.name} is an
            independent research tool, not registered with SEBI as an investment adviser or research analyst. Data from
            Yahoo Finance and NSE disclosures can be delayed or incomplete.{" "}
            <Link
              href="/disclaimer"
              className="text-foreground/85 underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent transition-colors duration-150"
            >
              Read the disclaimer
            </Link>
            .
          </p>
          <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80">
            © {YEAR} {SITE.name} · Built by {SITE.builder}
          </p>
        </div>
      </div>
    </footer>
  )
}
