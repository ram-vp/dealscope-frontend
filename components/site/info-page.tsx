import type React from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { formatAsOfDate } from "@/components/dealscope/data-freshness"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbJsonLd } from "@/lib/seo"
import { LEGAL_UPDATED } from "@/lib/site"
import { cn } from "@/lib/utils"

// The About, Methodology and legal pages share the homepage's chapter grammar:
// an orange "01 / LABEL" index, a heading on the left five columns and the
// body on the right, full-width rules between chapters, max-w-5xl content.

const GUTTER = "px-4 sm:px-6 md:px-12"
const WIDTH = "max-w-5xl mx-auto"

export type ContentsItem = { id: string; label: string }

const pad = (n: number) => String(n).padStart(2, "0")

export function InfoPage({
  name,
  path,
  children,
}: {
  name: string
  path: string
  children: React.ReactNode
}) {
  return (
    <article className="relative bg-background text-foreground">
      <JsonLd data={breadcrumbJsonLd(name, path)} />
      {children}
    </article>
  )
}

export function InfoHero({
  section,
  title,
  lede,
  meta,
  contents,
  children,
}: {
  /** Breadcrumb trail after "DealScope", e.g. ["Legal", "Privacy"]. */
  section: string[]
  title: string
  lede: React.ReactNode
  meta?: React.ReactNode
  contents?: ContentsItem[]
  children?: React.ReactNode
}) {
  return (
    <div className={cn(GUTTER, "border-b border-border/40 pt-8 pb-12 sm:pt-12 sm:pb-16")}>
      <div className={WIDTH}>
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center hover:text-accent transition-colors duration-150"
              >
                DealScope
              </Link>
            </li>
            {section.map((crumb, i) => (
              <li key={crumb} className="flex items-center gap-x-2.5">
                <span aria-hidden="true" className="text-border">
                  /
                </span>
                <span
                  aria-current={i === section.length - 1 ? "page" : undefined}
                  className={i === section.length - 1 ? "text-foreground" : undefined}
                >
                  {crumb}
                </span>
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="mt-5 sm:mt-6 font-[family-name:var(--font-bebas)] text-[clamp(3rem,9vw,6.25rem)] leading-[0.9] tracking-tight text-foreground text-balance">
          {title}
        </h1>
        <p className="mt-5 sm:mt-6 max-w-2xl font-sans text-lg sm:text-xl leading-relaxed text-foreground/85 text-pretty">
          {lede}
        </p>
        {meta && (
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{meta}</p>
        )}
        {children}
        {contents && <Contents items={contents} />}
      </div>
    </div>
  )
}

/** "Effective 13 Dec 2026", for the legal pages' hero. */
export function EffectiveDate() {
  return (
    <>
      Effective <time dateTime={LEGAL_UPDATED}>{formatAsOfDate(LEGAL_UPDATED)}</time>
    </>
  )
}

function Contents({ items }: { items: ContentsItem[] }) {
  return (
    <nav aria-labelledby="contents-label" className="mt-10 sm:mt-12 border-t border-border/40 pt-5">
      <p id="contents-label" className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        On this page
      </p>
      <ol className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
        {items.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="group flex min-h-11 items-baseline gap-3 border-b border-border/30 py-2.5 font-sans text-[15px] text-foreground/85 hover:text-accent transition-colors duration-150"
            >
              <span className="font-mono text-xs tabular-nums text-accent">{pad(i + 1)}</span>
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * One numbered section. `display` sets the heading in Bebas like the homepage
 * chapters (About, Methodology); without it the heading is a sans title, which
 * reads better for the shorter, denser legal sections.
 */
export function Chapter({
  id,
  index,
  label,
  title,
  kicker,
  display = false,
  last = false,
  children,
}: {
  id: string
  index: number
  label?: string
  title: string
  kicker?: string
  display?: boolean
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(GUTTER, "py-12 sm:py-16", !last && "border-b border-border/40")}
    >
      <div className={cn(WIDTH, "grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-16")}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent font-semibold">
              {pad(index)}
              {label && <> / {label}</>}
            </p>
            <h2
              id={`${id}-title`}
              className={
                display
                  ? "mt-3 sm:mt-4 font-[family-name:var(--font-bebas)] text-[2.25rem] sm:text-5xl leading-[0.95] tracking-tight text-foreground text-balance"
                  : "mt-3 font-sans text-xl sm:text-2xl font-semibold leading-snug tracking-tight text-foreground text-balance"
              }
            >
              {title}
            </h2>
            {kicker && (
              <p className="mt-3 font-mono text-xs uppercase tracking-wider leading-relaxed text-muted-foreground">
                {kicker}
              </p>
            )}
          </div>
        </div>
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-8">{children}</div>
      </div>
    </section>
  )
}

export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="ds-prose">{children}</div>
}

/**
 * A real table on wide screens; on phones each row stacks into a block with
 * its column names as labels, so nothing scrolls sideways.
 */
export function DataTable({
  caption,
  columns,
  widths,
  rows,
}: {
  caption: string
  columns: string[]
  /** Column widths on wide screens, e.g. ["24%", "48%", "28%"]. */
  widths?: string[]
  rows: React.ReactNode[][]
}) {
  return (
    <div className="border border-border/60 bg-card/30">
      <table className="w-full border-collapse text-left max-sm:block">
        <caption className="sr-only">{caption}</caption>
        {widths && (
          <colgroup className="max-sm:hidden">
            {widths.map((width, i) => (
              <col key={i} style={{ width }} />
            ))}
          </colgroup>
        )}
        <thead className="max-sm:sr-only">
          <tr className="border-b border-border/60">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-3 whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-border/40 last:border-b-0 max-sm:block max-sm:px-4 max-sm:py-4">
              {row.map((cell, c) => (
                <td
                  key={c}
                  data-label={columns[c]}
                  className={cn(
                    "px-4 py-4 align-top font-sans text-base leading-relaxed max-sm:block max-sm:px-0 max-sm:py-1",
                    c === 0 ? "font-semibold text-foreground" : "text-foreground/80",
                    c > 0 &&
                      "max-sm:before:mt-2 max-sm:before:block max-sm:before:font-mono max-sm:before:text-[10px] max-sm:before:uppercase max-sm:before:tracking-[0.15em] max-sm:before:text-muted-foreground max-sm:before:content-[attr(data-label)]",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A formula or worked rule, set in mono with an orange rule on its edge. */
export function Formula({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="border border-border/60 border-l-2 border-l-accent bg-card/40 px-5 py-4">
      <p className="font-mono text-sm sm:text-base font-medium tracking-wide text-foreground break-words">
        {children}
      </p>
      {note && <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{note}</p>}
    </div>
  )
}

/** An aside inside a chapter: a short labelled note. */
export function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border/60 bg-card/30 px-5 py-4">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">{title}</p>
      <p className="mt-2 font-sans text-base leading-relaxed text-foreground/80 text-pretty">{children}</p>
    </div>
  )
}

/** Legal pages point here instead of repeating a contact channel: LinkedIn
 *  appears on the About page only, by the owner's decision. */
export function AboutContact({ children = "the contact on the About page" }: { children?: React.ReactNode }) {
  return <Link href="/about#contact">{children}</Link>
}

/** Closing band: where to go next. */
export function NextSteps({ links }: { links: { href: string; label: string; description: string }[] }) {
  return (
    <div className={cn(GUTTER, "py-12 sm:py-16 border-t border-border/40")}>
      <div className={cn(WIDTH, "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4")}>
        {links.map((link, i) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "group flex min-h-28 flex-col justify-between gap-6 border p-5 sm:p-6 transition-colors duration-200",
              i === 0
                ? "border-accent bg-accent/10 hover:bg-accent/15"
                : "border-border/70 bg-card/40 hover:border-accent",
            )}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              {link.description}
            </span>
            <span className="flex items-center justify-between gap-4 text-foreground group-hover:text-accent transition-colors duration-200">
              <span className="font-[family-name:var(--font-bebas)] text-3xl sm:text-4xl leading-none tracking-tight">
                {link.label}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
