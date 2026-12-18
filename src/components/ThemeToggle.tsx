"use client";

import { useSyncExternalStore } from "react";

const KEY = "offspec.theme";

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
const isDark = () => document.documentElement.dataset.theme === "dark";

/** "Invert color": flips the site between the light and dark palettes. */
export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const flip = () => {
    const next = !isDark();
    if (next) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {
      /* storage unavailable: the choice lasts for this page */
    }
  };
  return (
    <button type="button" onClick={flip} aria-pressed={dark} className="mono shrink-0 cursor-pointer text-ink">
      <span className="roll">
        <span data-text="Invert color">Invert color</span>
      </span>
    </button>
  );
}
