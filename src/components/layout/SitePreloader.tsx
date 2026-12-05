import { useEffect } from "react";

const MINIMUM_DISPLAY_MS = 950;
const EXIT_ANIMATION_MS = 700;
const SAFETY_TIMEOUT_MS = 20_000;

/**
 * The actual loader markup lives in index.html so it is visible while the
 * JavaScript bundle is still downloading. This component waits for the page's
 * load event, then fades that already-visible loader away.
 */
export default function SitePreloader() {
  useEffect(() => {
    const loader = document.getElementById("pj-initial-loader");
    if (!loader) return;

    let revealTimer = 0;
    let removeTimer = 0;
    let safetyTimer = 0;
    const startedAt = Number(loader.dataset.startedAt || performance.now());

    const reveal = () => {
      window.clearTimeout(safetyTimer);
      const remainingMinimum = Math.max(0, MINIMUM_DISPLAY_MS - (performance.now() - startedAt));
      revealTimer = window.setTimeout(() => {
        loader.classList.add("pj-preloader--leaving");
        removeTimer = window.setTimeout(() => loader.remove(), EXIT_ANIMATION_MS);
      }, remainingMinimum);
    };

    if (document.readyState === "complete") {
      reveal();
    } else {
      window.addEventListener("load", reveal, { once: true });
      safetyTimer = window.setTimeout(reveal, SAFETY_TIMEOUT_MS);
    }

    return () => {
      window.removeEventListener("load", reveal);
      window.clearTimeout(revealTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  return null;
}
