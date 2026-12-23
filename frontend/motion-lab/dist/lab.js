import { StateButton } from "./state-button.js";

const button = document.querySelector(".state-button");
const current = document.querySelector(".current-state");
const announcement = document.querySelector(".state-announcement");
const cards = [...document.querySelectorAll("[data-card-state]")];
let lastPhase = "idle";

document.addEventListener("statechange", (event) => {
  const { state, phase } = event.detail;
  current.dataset.current = state;
  for (const card of cards) card.dataset.active = String(card.dataset.cardState === state);
  if (phase !== lastPhase) {
    const messages = {
      idle: "Ready to send.",
      loading: "Sending message.",
      success: "Message sent successfully.",
      error: "Message failed. You can retry.",
    };
    announcement.textContent = messages[phase];
    lastPhase = phase;
  }
});

function fakeSend(outcome, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Cancelled", "AbortError"));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Cancelled", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      const failed = outcome === "error" || (outcome === "random" && Math.random() < 0.2);
      if (failed) reject(new Error("Simulated send failure"));
      else resolve();
    }, 850 + Math.random() * 650);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

const controller = new StateButton(button, fakeSend);
document.querySelectorAll("[data-outcome]").forEach((control) => {
  control.addEventListener("click", () => void controller.run(control.dataset.outcome));
});
document.querySelector(".reset-button").addEventListener("click", () => controller.reset());

const navigation = [...document.querySelectorAll("nav a")];
function updateNavigation() {
  const target = location.hash || "#playground";
  for (const link of navigation) {
    if (link.getAttribute("href") === target) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateNavigation);
updateNavigation();
