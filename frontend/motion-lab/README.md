# Buttons with a Brain

An accessible, interruptible button lifecycle demo for FE-AA1. The standalone page is in `dist/`; it also runs at `/motion-lab` in the portfolio app.

## Run locally

From `frontend`, run `npm run dev` and open http://localhost:3000/motion-lab. The standalone version can also be served with any static HTTP server pointing at `dist`.

Run the controller tests from `frontend` with `node --test tests/state-button.test.mjs`.

## Try the states

Hover or tab to the send button, then activate it with a click, Enter, or Space. The test controls force success or error, or run a random outcome with a 20% failure rate. Repeated sends are ignored during loading. The test controls can restart a run, and Reset cancels it. Error feedback remains while the button is hovered or keyboard-focused, then returns to idle after five seconds.

## Motion choices

Press feedback uses 120 ms for immediacy, hover and focus feedback uses 180 ms, and label movement uses 260 ms with a decelerating `cubic-bezier(.2, .8, .2, 1)`. Stacked labels and color layers use opacity and transforms, keeping the hit target stable. Reduced motion removes movement and spinning while retaining text, colors, and focus indicators.

## Reuse

`dist/state-button.js` exports `StateButton`. Pass a button with the phase layers shown in `dist/index.html` and an async task that accepts an outcome and an abort signal. The controller emits bubbling `statechange` events and exposes `run`, `reset`, and `destroy`. The demo task in `dist/lab.js` is simulated locally and makes no network requests.
