import assert from "node:assert/strict";
import test from "node:test";
import { StateButton } from "../motion-lab/dist/state-button.js";

class TestButton extends EventTarget {
  dataset = {};
  attributes = new Map();
  setAttribute(name, value) { this.attributes.set(name, value); }
  matches() { return false; }
}

function deferredTask() {
  const calls = [];
  const task = (outcome, signal) => new Promise((resolve, reject) => {
    calls.push({ outcome, signal, resolve, reject });
  });
  return { calls, task };
}

test("hover and keyboard-independent activation update the state", async () => {
  const element = new TestButton();
  const { task, calls } = deferredTask();
  const controller = new StateButton(element, task);
  try {
    const enter = new Event("pointerenter");
    Object.defineProperty(enter, "pointerType", { value: "mouse" });
    element.dispatchEvent(enter);
    assert.equal(controller.state, "engaged");
    element.dispatchEvent(new Event("pointerleave"));
    assert.equal(controller.state, "idle");
    element.dispatchEvent(new Event("click"));
    element.dispatchEvent(new Event("click"));
    assert.equal(calls.length, 1);
    assert.equal(controller.state, "loading");
    assert.equal(element.attributes.get("aria-disabled"), "true");
    calls[0].resolve();
    await Promise.resolve();
    assert.equal(controller.state, "success");
  } finally {
    controller.destroy();
  }
});

test("restarts and resets discard stale results", async () => {
  const element = new TestButton();
  const { task, calls } = deferredTask();
  const controller = new StateButton(element, task);
  try {
    const first = controller.run("success");
    const second = controller.run("error");
    assert.equal(calls[0].signal.aborted, true);
    calls[0].resolve();
    await first;
    assert.equal(controller.state, "loading");
    calls[1].reject(new Error("Simulated failure"));
    await second;
    assert.equal(controller.state, "error");
    const third = controller.run("random");
    controller.reset();
    assert.equal(calls[2].signal.aborted, true);
    calls[2].resolve();
    await third;
    assert.equal(controller.state, "idle");
  } finally {
    controller.destroy();
  }
});
