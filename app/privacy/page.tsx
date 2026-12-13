import {
  Chapter,
  DataTable,
  EffectiveDate,
  InfoHero,
  InfoPage,
  AboutContact,
  Prose,
} from "@/components/site/info-page"
import { pageMetadata } from "@/lib/seo"
import { SITE } from "@/lib/site"

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description: "What DealScope processes, why, who processes it, and your rights under India's DPDP Act, 2023.",
})

const CONTENTS = [
  { id: "responsible", label: "Who is responsible" },
  { id: "processed", label: "What is processed, and why" },
  { id: "not-collected", label: "What is not collected" },
  { id: "others", label: "Who else is involved" },
  { id: "retention", label: "How long it is kept" },
  { id: "rights", label: "Your rights" },
  { id: "children", label: "Children" },
  { id: "changes", label: "Changes" },
]

export default function PrivacyPage() {
  return (
    <InfoPage name="Privacy Policy" path="/privacy">
      <InfoHero
        section={["Legal", "Privacy"]}
        title="Privacy Policy"
        lede="DealScope has no accounts, forms, advertising or tracking cookies. This policy lists the little it does process, why, and your rights under India's Digital Personal Data Protection Act, 2023."
        meta={<EffectiveDate />}
        contents={CONTENTS}
      />

      <Chapter id="responsible" index={1} title="Who is responsible">
        <Prose>
          <p>
            DealScope is an independent project run by {SITE.owner}, who decides how and why the data below is processed
            (the &ldquo;Data Fiduciary&rdquo; under the Digital Personal Data Protection Act, 2023).
          </p>
          <p>
            For any privacy question or grievance, use <AboutContact />.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="processed" index={2} title="What is processed, and why">
        <DataTable
          caption="Personal data DealScope processes"
          columns={["Data", "What it includes", "Why"]}
          widths={["24%", "46%", "30%"]}
          rows={[
            [
              "Hosting logs",
              "Your IP address, browser details and the address you request. A shared DealScope link contains its search and filters, so these are part of that address.",
              "To deliver the site and keep it secure",
            ],
            [
              "Usage analytics",
              "Page path, referrer, approximate location (country, region, city), operating system, browser and device type. No cookies; visitors are told apart by a hash of the request that is discarded after 24 hours.",
              "To count visits",
            ],
            [
              "Performance timings",
              "Page path and Core Web Vitals. No cookies.",
              "To keep pages fast",
            ],
            [
              "Theme preference",
              "Your light or dark choice, saved in your browser's local storage and never sent anywhere.",
              "To remember your choice",
            ],
            [
              "Messages you send",
              "What you write when you get in touch through the About page.",
              "To reply and keep a record of the request",
            ],
          ]}
        />
        <Prose>
          <p>
            Usage analytics come from Vercel Web Analytics and performance timings from Vercel Speed Insights. DealScope
            removes search terms, filters and tickers from the address before either is sent.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="not-collected" index={3} title="What is not collected">
        <Prose>
          <p>
            No names, phone numbers, financial details, portfolios or identity documents are asked for. Searching and
            ranking happen in your browser. CSV exports are created on your device and are not uploaded.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="others" index={4} title="Who else is involved">
        <Prose>
          <p>
            Vercel Inc. processes hosting and analytics data on DealScope&apos;s behalf and may do so outside India. See{" "}
            <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">
              Vercel&apos;s privacy notice
            </a>{" "}
            and its{" "}
            <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
              analytics privacy documentation
            </a>
            .
          </p>
          <p>
            A message sent through the contact on the About page is also processed by that platform, LinkedIn, under its
            own privacy policy. News and filing links open other websites, which have their own policies.
          </p>
          <p>DealScope does not sell personal data.</p>
        </Prose>
      </Chapter>

      <Chapter id="retention" index={5} title="How long it is kept">
        <Prose>
          <p>
            Hosting logs and aggregate analytics are kept for the periods Vercel sets for the plan in use. Messages are
            kept only as long as needed to handle your request or to meet a legal obligation.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="rights" index={6} title="Your rights under the DPDP Act">
        <Prose>
          <p>
            As the relevant provisions of the Act and the DPDP Rules, 2025 come into force (most of them from 13 May 2027),
            you can:
          </p>
          <ul>
            <li>ask for a summary of the personal data processed about you and who it was shared with;</li>
            <li>ask for it to be corrected, completed, updated or erased;</li>
            <li>withdraw any consent you gave, as easily as you gave it;</li>
            <li>nominate someone to exercise these rights if you die or lose capacity;</li>
            <li>raise a grievance, and if it is not resolved, complain to the Data Protection Board of India.</li>
          </ul>
          <p>
            You can make any of these requests now through <AboutContact />. Grievances will be
            answered within 90 days at the latest. Because there are no accounts, it may not be possible to link anonymous
            analytics to you.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="children" index={7} title="Children">
        <Prose>
          <p>
            DealScope is not directed at anyone under 18 and does not knowingly process children&apos;s personal data. If
            you believe a child has sent personal data, use <AboutContact /> and it will be deleted.
          </p>
        </Prose>
      </Chapter>

      <Chapter id="changes" index={8} title="Changes" last>
        <Prose>
          <p>Changes are published on this page with a new effective date.</p>
        </Prose>
      </Chapter>
    </InfoPage>
  )
}
