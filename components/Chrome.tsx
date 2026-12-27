"use client";

import { useEffect, useState } from "react";
import { sections } from "@/content/site";

const sectorNames: Record<string, string> = {
  hero: "LAUNCHPAD", about: "THE SUN", experience: "PLANET CAREER", projects: "RINGWORLD", blog: "DEEP SIGNAL", contact: "HOME BASE",
};

/** Tracks which section is in the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return active;
}

export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}

export function SideNav() {
  const active = useActiveSection();
  return (
    <nav className="orbit-nav" aria-label="Sections">
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} className={active === s.id ? "is-active" : ""} style={{ ["--c" as string]: s.color }}
          aria-current={active === s.id ? "true" : undefined}>
          <span>{s.label}</span><i aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}

export function Hud() {
  const active = useActiveSection();
  const [alt, setAlt] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setAlt(Math.round(window.scrollY * 1.7))); };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="hud" aria-hidden="true">
      <div>ALT <b>{String(alt).padStart(6, "0")}</b> km</div>
      <div>SECTOR <b>{sectorNames[active]}</b></div>
    </div>
  );
}
