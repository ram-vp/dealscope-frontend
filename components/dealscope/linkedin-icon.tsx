import type { SVGProps } from "react"

/**
 * LinkedIn mark, drawn exactly as lucide-react 0.454's `Linkedin` icon
 * (ISC licence). lucide-react 1.x removed brand icons, so the import broke
 * the build on Dependabot #109; this keeps the About page pixel-identical
 * whichever lucide version is installed. Same API as a lucide icon for the
 * props this site uses (className, aria-*).
 */
export function LinkedinIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["lucide lucide-linkedin", className].filter(Boolean).join(" ")}
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}
