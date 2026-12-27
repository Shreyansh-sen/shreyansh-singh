"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { facts } from "@/content/site";

/**
 * Every few seconds a slow shooting star crosses the sky pulling a fact about me.
 * Animated with transforms only (GPU-composited), so it never causes repaints.
 */
export default function ShootingFacts() {
  const star = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0, timer: ReturnType<typeof setTimeout>, tween: gsap.core.Timeline | undefined;

    const fly = () => {
      const busy = document.hidden || document.querySelector("dialog[open]") || !document.documentElement.classList.contains("launched");
      if (!busy && star.current && label.current) {
        const W = innerWidth, H = innerHeight;
        const ltr = Math.random() < 0.5;
        const angle = (10 + Math.random() * 12) * (Math.PI / 180);
        const y0 = H * (0.12 + Math.random() * 0.25);
        const dist = W * 1.25;
        const x0 = ltr ? -W * 0.1 : W * 1.1;
        const dx = (ltr ? 1 : -1) * Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
        label.current.textContent = facts[i++ % facts.length];
        star.current.dataset.dir = ltr ? "ltr" : "rtl";
        star.current.style.setProperty("--angle", `${(ltr ? 1 : -1) * angle}rad`);
        tween = gsap.timeline()
          .set(star.current, { x: x0, y: y0, opacity: 0 })
          .to(star.current, { opacity: 1, duration: 0.8 }, 0)
          .to(star.current, { x: x0 + dx, y: y0 + dy, duration: 9, ease: "none" }, 0)
          .to(star.current, { opacity: 0, duration: 1 }, 8);
      }
      timer = setTimeout(fly, (busy ? 3000 : 10000) + Math.random() * 5000);
    };
    timer = setTimeout(fly, 6000);
    return () => { clearTimeout(timer); tween?.kill(); };
  }, []);

  return (
    <div className="fact" ref={star} aria-hidden="true">
      <i className="fact__head" />
      <span className="fact__label" ref={label} />
    </div>
  );
}
