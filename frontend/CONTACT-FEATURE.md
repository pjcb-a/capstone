# Make It Do Something · Contact form

## Plain-words explainer

A backend is the part of a website that runs on a server and handles work such as receiving a message. My portfolio’s contact form lets a visitor send me their name, email and message. The browser sends those details to my Next.js server. The server checks them and forwards them to Formspree, which emails my configured inbox. The site shows a confirmation when Formspree accepts the message, or an error if the request fails.

Review this draft and put it in your own words before submitting the assignment.

## Set up the free form

1. Create or sign in to [Formspree](https://formspree.io/), verify your email, and create a contact form on the [Free plan](https://formspree.io/plans). Set its notification recipient to your inbox.
2. Copy the form ID from its integration URL, `https://formspree.io/f/FORM_ID`.
3. Set `FORMSPREE_FORM_ID=FORM_ID` in `.env.local` for local testing. For the live site, set the same variable in the deployment’s environment settings and redeploy. Keep `.env.local` out of Git.
4. Open `/contact` on the deployed site. Send a clearly labeled test message using an email address you control. Check the recipient inbox and Formspree’s submissions dashboard for that exact message.
5. Capture the received email or dashboard entry as evidence. Hide private information you do not want to submit. Add the live `/contact` URL, evidence and your explainer to the assignment card.

The form needs a configured ID to send. The application returns an unavailable message until it is configured. A mocked test cannot establish inbox delivery.

## Delivery evidence

On 23 December 2026, the local production Next.js server accepted the test message “Portfolio contact delivery check from the Next.js contact form.” Its `/api/contact` response was HTTP 200, and the message appeared in the [Portfolio Contact submissions inbox](https://formspree.io/forms/mjyrprrk/submissions). This dashboard requires the form owner to sign in.

The email notification and the deployed site still need verification. Once deployed, send a fresh test from the public `/contact` page and capture the received message for the assignment.
