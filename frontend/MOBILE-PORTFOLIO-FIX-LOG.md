# Open It on Your Phone — fix log

## Portfolio

The existing public portfolio is at [capstone-jp-jacob.vercel.app](https://capstone-jp-jacob.vercel.app/). The changes below were verified in a local production build. The physical-phone check is still pending because no phone was available.

| Before | After |
| --- | --- |
| At 375px, six header links wrapped beside the logo. The link targets were narrow and the logo sat between rows. | Added a keyboard-accessible Menu disclosure at widths up to 800px. Links have at least 44px of height and the menu closes after navigation or Escape. |
| The home artwork loaded a 516,016-byte SVG containing thousands of polygons. | Replaced it with a 35,290-byte, 1040 × 760 WebP and responsive Next.js image sizing. The source file is 93% smaller. The generated image transferred about 20.6 KB in the 375px browser check. |
| Project descriptions used smaller text and form fields had faint borders. | Increased descriptions to 16px with 1.55 line spacing and strengthened form borders. Enlarged navigation and action targets. |
| The chat transcript could scroll without keyboard focus. | Made the transcript focusable and added a visible focus indicator. |
| The health layout nested HTML and body elements inside the root layout. | Removed the nested document elements and gave the route a proper page title. |
| The project index was hard to find, and the detail back link went to the home section. | Added a View all projects link and changed the back link to the project index. Added a link to the portfolio source. |

## Evidence and checks

- [Before, 375px browser emulation](checkpoint-evidence/mobile-audit-before.png) shows the local development build and its development indicator.
- [After, 375px browser emulation](checkpoint-evidence/mobile-audit-after.png) and [1280px production build](checkpoint-evidence/desktop-audit-after.png) show the updated layout.
- Production browser checks covered every portfolio route at 375px, 768px and 1280px, internal links and anchors, the mobile menu, keyboard navigation and image loading.
- Automated WCAG 2.1 A/AA checks passed at 375px and 1280px on the checked pages, including the expanded mobile menu. Automated checks cannot establish full accessibility compliance.
- GitHub profile and source links returned HTTP 200. LinkedIn redirected to its sign-in page for a signed-out browser, so the profile content could not be verified. The Motion Lab demo opened successfully. The three personal project pages currently have no published demo or repository URLs in the project data.
- The local health page rendered a JSON fixture successfully. The existing live health page also showed a successful fetch. Lint, production build, 25 unit tests, 2 controller tests and 13 browser tests passed.
- Updated Next.js and Zod after the dependency audit reported advisories. The final `npm audit` reported zero vulnerabilities.

## Remaining phone check

Open the deployed URL on a physical phone. Check the menu, project artwork, contact form and Motion Lab, then capture a phone screenshot. The screenshots above are browser emulation and do not satisfy the physical-device requirement.
