// One source for identity, URLs and contact details used in metadata,
// structured data, the footer and the legal pages.
//
// Contact is LinkedIn only, by the owner's decision (13 Dec 2026). Do not add
// an email address anywhere on the site.

export const SITE = {
  name: "DealScope",
  url: "https://dealscope-screener.vercel.app",
  title: "DealScope: Sector-relative comps and screening for NSE companies",
  description:
    "Screen NSE-listed Indian companies by sector-relative operating percentiles, peer trading multiples, and promoter pledge telemetry. Free, no account required.",
  tagline: "Sector-relative screening and comps for NSE-listed companies.",
  owner: "Ramsuthakaran VP",
  builder: "Ram VP",
  linkedin: "https://www.linkedin.com/in/ramsuthakaran-vp-778b4731b/",
} as const

/** The date the legal pages took effect. Change it whenever their substance changes. */
export const LEGAL_UPDATED = "2026-12-13"

export const LEGAL_PAGES = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const

export const PRODUCT_PAGES = [
  { href: "/", label: "Screener" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
] as const
