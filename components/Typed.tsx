"use client";

import { useEffect, useState } from "react";

/** Typewriter that cycles through phrases. The first phrase is server-rendered for SEO. */
export default function Typed({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState(phrases[0]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(3500);
      for (let k = 1; alive; k = (k + 1) % phrases.length) {
        const prev = phrases[(k + phrases.length - 1) % phrases.length];
        for (let i = prev.length; i >= 0 && alive; i--) { setText(prev.slice(0, i)); await wait(22); }
        const t = phrases[k];
        for (let i = 1; i <= t.length && alive; i++) { setText(t.slice(0, i)); await wait(45); }
        await wait(1800);
      }
    })();
    return () => { alive = false; };
  }, [phrases]);
  return <span className="typed">{text}</span>;
}
