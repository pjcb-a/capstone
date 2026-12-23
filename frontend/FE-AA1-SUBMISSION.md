# FE-AA1 · Buttons with a Brain

- [Live demo · Motion Lab](https://buttons-with-a-brain.idealnote262144.chatgpt.site/)
- [Source code](https://github.com/pjcb-a/capstone/tree/main/frontend/motion-lab)
- [Offline HTML demo](checkpoint-evidence/FE-AA1-Buttons-with-a-Brain.html) · download and open in a browser

The live demo is private to the site owner and may require sign-in. The same demo runs at `/motion-lab` in the capstone frontend.

## Motion choices

Press feedback uses 120 ms for immediacy, hover and focus use 180 ms for a clear response, and state labels move over 260 ms with a decelerating `cubic-bezier(.2, .8, .2, 1)`. Transform and opacity keep transitions interruptible while the hit target stays stable. Reduced motion removes movement and spinning while preserving labels, colors, and focus feedback.

Use the Success, Error, and Random controls to test outcomes. The random simulation has a 20% failure rate, and Reset cancels an active run.
