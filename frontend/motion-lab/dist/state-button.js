/**
 * Controls the lifecycle of a button with stacked, CSS-animated phase labels.
 * The supplied task receives an outcome and an AbortSignal.
 */
export class StateButton {
  constructor(element, task) {
    this.element = element;
    this.task = task;
    this.phase = "idle";
    this.pointerInside = false;
    this.keyboardFocus = false;
    this.generation = 0;
    this.returnTimer = undefined;
    this.request = undefined;
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal };

    element.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") this.pointerInside = true;
      this.updateInteraction();
    }, options);
    element.addEventListener("pointerleave", () => {
      this.pointerInside = false;
      this.updateInteraction();
    }, options);
    element.addEventListener("focus", () => {
      this.keyboardFocus = element.matches(":focus-visible");
      this.updateInteraction();
    }, options);
    element.addEventListener("blur", () => {
      this.keyboardFocus = false;
      this.updateInteraction();
    }, options);
    element.addEventListener("pointerdown", () => {
      this.keyboardFocus = false;
      this.updateInteraction();
    }, options);
    element.addEventListener("keydown", () => {
      if (!this.keyboardFocus && element.matches(":focus-visible")) {
        this.keyboardFocus = true;
        this.updateInteraction();
      }
    }, options);
    element.addEventListener("click", () => {
      if (this.phase !== "loading") void this.run();
    }, options);
    this.setPhase("idle");
  }

  get state() {
    return this.phase === "idle" && (this.pointerInside || this.keyboardFocus)
      ? "engaged"
      : this.phase;
  }

  updateInteraction() {
    this.element.dataset.engaged = String(this.pointerInside || this.keyboardFocus);
    this.emit();
    if (this.phase === "error") this.scheduleReturn();
  }

  setPhase(phase) {
    this.phase = phase;
    this.element.dataset.phase = phase;
    this.element.setAttribute("aria-disabled", String(phase === "loading"));
    const labels = {
      idle: "Send message",
      loading: "Sending message",
      success: "Message sent. Send another message",
      error: "Retry message",
    };
    this.element.setAttribute("aria-label", labels[phase]);
    this.emit();
  }

  emit() {
    this.element.dispatchEvent(new CustomEvent("statechange", {
      bubbles: true,
      detail: { state: this.state, phase: this.phase },
    }));
  }

  scheduleReturn() {
    clearTimeout(this.returnTimer);
    if (this.phase === "error" && (this.pointerInside || this.keyboardFocus)) return;
    const duration = this.phase === "error" ? 5000 : 2200;
    this.returnTimer = setTimeout(() => this.reset(), duration);
  }

  async run(outcome = "random") {
    if (!["random", "success", "error"].includes(outcome)) return;
    const generation = ++this.generation;
    clearTimeout(this.returnTimer);
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    this.setPhase("loading");
    try {
      await this.task(outcome, request.signal);
      if (generation !== this.generation) return;
      this.setPhase("success");
    } catch {
      if (generation !== this.generation || request.signal.aborted) return;
      this.setPhase("error");
    } finally {
      if (generation === this.generation) {
        this.request = undefined;
        if (this.phase === "success" || this.phase === "error") this.scheduleReturn();
      }
    }
  }

  reset() {
    ++this.generation;
    clearTimeout(this.returnTimer);
    this.request?.abort();
    this.request = undefined;
    this.setPhase("idle");
  }

  destroy() {
    this.reset();
    this.listeners.abort();
  }
}
