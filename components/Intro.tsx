"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { launch } from "@/lib/solar";

/** Cinematic 3-2-1 countdown. Shown once per browser session; any input skips it. */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLDivElement>(null);
  const msg = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current!;
    let done = false;
    const finish = (fast = false) => {
      if (done) return;
      done = true;
      sessionStorage.setItem("launched", "1");
      launch();
      gsap.to(el, { opacity: 0, duration: fast ? 0.4 : 1.1, ease: "power2.out", onComplete: () => setGone(true) });
    };

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem("launched")) { finish(true); return; }

    const steps: [string, string][] = [["3", "FUELING ENGINES"], ["2", "ALIGNING ORBITS"], ["1", "IGNITION"]];
    const tl = gsap.timeline({ delay: 0.4, onComplete: () => finish() });
    steps.forEach(([n, m]) => {
      tl.call(() => { count.current!.textContent = n; msg.current!.textContent = m; })
        .fromTo(count.current, { scale: 1.6, opacity: 0, filter: "blur(12px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.28, ease: "expo.out" })
        .to(count.current, { scale: 0.85, opacity: 0, filter: "blur(6px)", duration: 0.42, ease: "power2.in" });
    });

    const skip = () => { tl.kill(); finish(true); };
    const opts = { once: true, passive: true } as const;
    addEventListener("wheel", skip, opts); addEventListener("keydown", skip, opts);
    addEventListener("touchstart", skip, opts); el.addEventListener("pointerdown", skip, opts);
    return () => {
      tl.kill();
      removeEventListener("wheel", skip); removeEventListener("keydown", skip); removeEventListener("touchstart", skip);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="intro" role="presentation">
      <div>
        <div ref={count} className="intro__count" />
        <div ref={msg} className="intro__msg">INITIATING LAUNCH SEQUENCE</div>
      </div>
      <div className="intro__skip">scroll or click to skip</div>
    </div>
  );
}
