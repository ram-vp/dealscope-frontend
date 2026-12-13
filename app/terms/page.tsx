import Link from "next/link"
import { AboutContact, Chapter, EffectiveDate, InfoHero, InfoPage, Prose } from "@/components/site/info-page"
import { pageMetadata } from "@/lib/seo"
import { SITE } from "@/lib/site"

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Use",
  description: "The terms for using DealScope, a free screener for NSE-listed Indian companies.",
})

const CONTENTS = [
  { id: "service", label: "What the service is" },
  { id: "use", label: "Acceptable use" },
  { id: "ownership", label: "Ownership" },
  { id: "warranty", label: "No warranty" },
  { id: "liability", label: "Liability" },
  { id: "law", label: "Governing law" },
  { id: "contact", label: "Contact and changes" },
]

export default function TermsPage() {
  return (
    <InfoPage name="Terms of Use" path="/terms">
      <InfoHero
        section={["Legal", "Terms"]}
        title="Terms of Use"
        lede={`These terms cover your use of DealScope, a free tool run by ${SITE.owner}. By using it you accept them.`}
        meta={<EffectiveDate />}
        contents={CONTENTS}
      />

      <Chapter id="service" index={1} title="What the service is">
        <Prose>
          <p>
            DealScope screens NSE-listed companies, calculates sector-relative percentiles and indicative ranges from
            listed-peer multiples, and lists historical deals for context. It is for information and research. It does
            not give advice: read the <Link href="/disclaimer">disclaimer</Link> before relying on anything here.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="use" index={2} title="Acceptable use">
        <Prose>
          <p>You may use the site and its CSV exports for your own research and internal work. Do not:</p>
          <ul>
            <li>attack, overload or try to break the service;</li>
            <li>present its output as investment advice or as a regulated research report;</li>
            <li>resell the underlying third-party data, which remains subject to its providers&apos; terms.</li>
          </ul>
        </Prose>
      </Chapter>

      <Chapter id="ownership" index={3} title="Ownership">
        <Prose>
          <p>
            Company names, trademarks, filings, news headlines and market data belong to their owners. Their appearance
            here does not imply endorsement by any company, exchange, regulator or data provider.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="warranty" index={4} title="No warranty">
        <Prose>
          <p>
            The service is provided as is and as available. Data can be late, incomplete or wrong, and the site can change
            or stop without notice. No promise is made that it is accurate or fit for a particular purpose.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="liability" index={5} title="Liability">
        <Prose>
          <p>
            To the extent the law allows, {SITE.owner} is not liable for any loss arising from use of the site or reliance
            on its output, including trading and transaction losses. Nothing here limits liability that cannot be limited
            under applicable law.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="law" index={6} title="Governing law">
        <Prose>
          <p>These terms are governed by the laws of India.</p>
        </Prose>
      </Chapter>

      <Chapter id="contact" index={7} title="Contact and changes" last>
        <Prose>
          <p>
            Send questions through <AboutContact />. Changes to these terms are published on this page with a new
            effective date.
          </p>
        </Prose>
      </Chapter>
    </InfoPage>
  )
}
