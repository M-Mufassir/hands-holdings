"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Route-change wipe, plus a one-time settle for sections that start below the fold. */
export function RouteMotion() {
  const pathname = usePathname();
  const [firstPath] = useState(pathname);
  const [navigated, setNavigated] = useState(false);

  useEffect(() => {
    if (pathname !== firstPath) setNavigated(true);
  }, [pathname, firstPath]);

  useEffect(() => {
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame || e.pointerType !== "mouse") return;
      const el = (e.target as Element).closest<HTMLElement>(".techno-card, .techno-card-dark, .hh-glow");
      if (!el) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - box.left}px`);
        el.style.setProperty("--my", `${e.clientY - box.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-reveal", "in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -60px 0px" }
    );

    const scan = () => {
      document.querySelectorAll(".storefront-shell main section").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        el.setAttribute("data-reveal", "wait");
        io.observe(el);
      });
    };

    const mo = new MutationObserver(scan);
    // Wait for streamed and Suspense content to hydrate before marking anything.
    const start = window.setTimeout(() => {
      scan();
      const main = document.querySelector(".storefront-shell main");
      if (main) mo.observe(main, { childList: true, subtree: true });
    }, 600);

    return () => {
      window.clearTimeout(start);
      io.disconnect();
      mo.disconnect();
      document
        .querySelectorAll('[data-reveal="wait"]')
        .forEach((el) => el.removeAttribute("data-reveal"));
    };
  }, [pathname]);

  return navigated ? <div key={pathname} aria-hidden="true" className="hh-route-wipe" /> : null;
}
