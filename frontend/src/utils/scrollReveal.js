// ================================================================
// Scroll Reveal — one shared IntersectionObserver for the whole app.
// Any element with a `data-reveal` attribute fades/slides in once when
// it enters the viewport. Cheap: a single observer, unobserves after
// reveal, and no-ops entirely when the user prefers reduced motion.
// ================================================================

let observer = null;
const revealedClass = "nh-revealed";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function ensureObserver() {
  if (observer || typeof window === "undefined") return observer;

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add(revealedClass);
          observer.unobserve(entry.target); // reveal once, then release
        }
      }
    },
    { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  return observer;
}

/**
 * Scan the DOM for not-yet-revealed [data-reveal] elements and observe them.
 * Safe to call repeatedly (e.g. after every route change / async render).
 */
export function scanReveal() {
  if (typeof document === "undefined") return;

  // Reduced motion: reveal everything immediately, skip animation.
  if (prefersReducedMotion()) {
    document
      .querySelectorAll(`[data-reveal]:not(.${revealedClass})`)
      .forEach((el) => el.classList.add(revealedClass));
    return;
  }

  const obs = ensureObserver();
  if (!obs) return;

  document
    .querySelectorAll(`[data-reveal]:not(.${revealedClass})`)
    .forEach((el) => obs.observe(el));
}

export function teardownReveal() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}
