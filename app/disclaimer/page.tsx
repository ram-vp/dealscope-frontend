import Link from "next/link"
import { AboutContact, Chapter, EffectiveDate, InfoHero, InfoPage, Prose } from "@/components/site/info-page"
import { pageMetadata } from "@/lib/seo"
import { SITE } from "@/lib/site"

export const metadata = pageMetadata({
  path: "/disclaimer",
  title: "Disclaimer",
  description: "DealScope is not investment advice and is not registered with SEBI. Data sources and known limits.",
})

const CONTENTS = [
  { id: "sebi", label: "Not registered with SEBI" },
  { id: "meaning", label: "What scores and ranges mean" },
  { id: "data", label: "Data sources and limits" },
  { id: "risk", label: "Investment risk" },
  { id: "errors", label: "Report an error" },
]

export default function DisclaimerPage() {
  return (
    <InfoPage name="Disclaimer" path="/disclaimer">
      <InfoHero
        section={["Legal", "Disclaimer"]}
        title="Disclaimer"
        lede="DealScope is not investment advice. Nothing on this site is a recommendation to buy, sell or hold any security."
        meta={<EffectiveDate />}
        contents={CONTENTS}
      />

      <Chapter id="sebi" index={1} title="Not registered with SEBI">
        <Prose>
          <p>
            DealScope and {SITE.owner} are not registered with the Securities and Exchange Board of India (SEBI) as an
            Investment Adviser under the SEBI (Investment Advisers) Regulations, 2013, or as a Research Analyst under the
            SEBI (Research Analysts) Regulations, 2014. Consult a SEBI-registered professional before making an investment
            decision.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="meaning" index={2} title="What scores and ranges mean">
        <Prose>
          <p>
            Scores are arithmetic: percentile ranks inside a sector, averaged with the weights you choose. A high score is
            not a view on a company&apos;s prospects or share price.
          </p>
          <p>
            Valuation ranges apply sector peer multiples to reported earnings. They are not price targets, forecasts,
            valuations for a transaction or fairness opinions.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="data" index={3} title="Where the data comes from, and its limits">
        <Prose>
          <ul>
            <li>Market capitalisation and fundamentals come from Yahoo Finance, which can be late or wrong.</li>
            <li>
              Fundamentals are trailing figures as of the pull date in the header, which is not the date of the financial
              statements.
            </li>
            <li>
              Promoter holding uses Yahoo Finance&apos;s insider holding as a proxy. It can differ from the shareholding
              pattern filed with the exchange.
            </li>
            <li>Promoter pledge comes from NSE disclosures and is refreshed less often than other fields.</li>
            <li>Deals are a hand-compiled, incomplete set. One transaction can appear in more than one annual report.</li>
            <li>Company summaries are written by AI and may be dated or wrong.</li>
            <li>News and filings are matched to companies by name, so some will be irrelevant. They are not endorsements.</li>
          </ul>
          <p>
            Check every figure against the company&apos;s own filings. Each calculation is set out in the{" "}
            <Link href="/methodology">methodology</Link>.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="risk" index={4} title="Investment risk">
        <Prose>
          <p>
            Investments in securities are subject to market risks, including loss of capital. Past performance does not
            indicate future results.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="errors" index={5} title="Report an error" last>
        <Prose>
          <p>
            If a number looks wrong, send the ticker and the field through <AboutContact />.
          </p>
        </Prose>
      </Chapter>
    </InfoPage>
  )
}
