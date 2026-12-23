"use client";

import { useRef } from "react";
import Navigation from "./Navigation";

export default function MobileNavigation() {
  const disclosure = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (disclosure.current) disclosure.current.open = false;
  }

  return (
    <details
      className="mobile-navigation"
      ref={disclosure}
      onKeyDown={(event) => {
        if (event.key === "Escape" && disclosure.current?.open) {
          closeMenu();
          disclosure.current.querySelector("summary")?.focus();
        }
      }}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) closeMenu();
      }}
    >
      <summary>Menu <span aria-hidden="true">☰</span></summary>
      <Navigation />
    </details>
  );
}
