import { personalProjects } from "@/lib/portfolio";
import styles from "./PortfolioHome.module.css";

type ProjectSlug = (typeof personalProjects)[number]["slug"];

export default function ProjectArtwork({ slug }: { slug: ProjectSlug }) {
  return (
    <div className={`${styles.projectArt} ${styles[slug]}`} aria-hidden="true">
      <svg viewBox="0 0 360 180" className={styles.projectIllustration}>
        <defs>
          <pattern id={`grid-${slug}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="currentColor" strokeWidth="0.7" opacity=".18" />
          </pattern>
          <filter id={`shadow-${slug}`} x="-30%" y="-40%" width="160%" height="190%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <rect width="360" height="180" fill={`url(#grid-${slug})`} />
        {slug === "kasundo" && (
          <>
            <ellipse cx="181" cy="151" rx="79" ry="10" fill="#413981" opacity=".2" filter="url(#shadow-kasundo)" />
            <g transform="rotate(-10 166 88)">
              <rect x="116" y="29" width="100" height="119" rx="11" fill="#8273d3" stroke="#53459c" strokeWidth="1.5" />
              <path d="M129 45h60" stroke="#d8d1ff" strokeWidth="5" strokeLinecap="round" />
              <path d="M129 61h73M129 75h73M129 89h73" stroke="#aa9eec" strokeWidth="2" />
            </g>
            <g transform="rotate(8 193 96)">
              <path d="M148 40h87a9 9 0 0 1 9 9v95l-10-5-10 5-10-5-10 5-10-5-10 5-10-5-10 5-10-5-10 5V49a9 9 0 0 1 9-9Z" fill="#f5f0ff" stroke="#574a9a" strokeWidth="1.6" />
              <circle cx="156" cy="58" r="7" fill="#8c7cda" />
              <path d="M170 56h48M170 62h32" stroke="#8c7cda" strokeWidth="3" strokeLinecap="round" />
              <path d="M154 78h74M154 93h74M154 108h74" stroke="#bcb1e4" strokeWidth="2" />
              <path d="M154 120h29M211 120h17" stroke="#695ab3" strokeWidth="3" strokeLinecap="round" />
            </g>
          </>
        )}
        {slug === "streako" && (
          <>
            <ellipse cx="180" cy="153" rx="65" ry="9" fill="#904124" opacity=".2" filter="url(#shadow-streako)" />
            <circle cx="180" cy="88" r="61" fill="#b34729" />
            <circle cx="180" cy="84" r="61" fill="#f27b48" stroke="#9c4027" strokeWidth="1.5" />
            <circle cx="180" cy="84" r="51" fill="#ffddbc" stroke="#a64b2d" strokeWidth="1.5" />
            <circle cx="180" cy="84" r="43" fill="none" stroke="#e4a077" strokeWidth="2" strokeDasharray="1 5.2" />
            <path d="M180 41a43 43 0 1 1-36 66" fill="none" stroke="#c7502c" strokeWidth="4" strokeLinecap="round" />
            <text x="180" y="91" textAnchor="middle" fill="#813820" fontFamily="Arial, sans-serif" fontSize="23" fontWeight="700" letterSpacing="-1.5">25:00</text>
          </>
        )}
        {slug === "gohan" && (
          <>
            <ellipse cx="178" cy="149" rx="75" ry="9" fill="#435e36" opacity=".2" filter="url(#shadow-gohan)" />
            <g stroke="#486743" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M119 91c2-20 23-35 60-35s58 15 62 35" fill="#f3efcf" />
              <path d="M120 91c10-9 18-6 23-13 7 8 13-4 21-3 8 8 14-3 23-1 9 7 16-2 23 5 10-2 21 3 29 12" fill="none" />
              <path d="M111 91h137c-4 30-22 49-64 52-40 0-66-19-73-52Z" fill="#8caa75" />
              <path d="M110 91c29 10 102 11 139 0M145 134c18 5 51 6 71-1" fill="none" />
              <path d="m202 66 49-45m-40 49 53-42" stroke="#5c7147" strokeWidth="4" />
              <path d="M157 48c-8-9 5-12 1-21m21 16c-8-9 5-12 1-21" fill="none" opacity=".65" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
