"use client";

import { useRef, useState } from "react";
import type { Project } from "@/content/site";

/** Project cards. The only place a visitor needs to click: it opens a details dialog. */
export default function ProjectsGrid({ projects }: { projects: Project[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Project | null>(null);

  const show = (p: Project) => { setOpen(p); dialog.current?.showModal(); };
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  };

  return (
    <>
      <ul className="projects__grid">
        {projects.map((p, i) => (
          <li key={p.slug} data-reveal>
            <article className="project card" style={{ ["--accent" as string]: p.color }} onPointerMove={tilt}
              onPointerLeave={(e) => (e.currentTarget.style.transform = "")}>
              <div className="project__moon" aria-hidden="true" />
              <p className="eyebrow">MOON {String(i + 1).padStart(2, "0")}</p>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <ul className="tags" aria-label="Tech stack">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
              <button className="project__open" onClick={() => show(p)} aria-haspopup="dialog">
                View mission <span aria-hidden="true">→</span>
              </button>
            </article>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="modal" aria-labelledby="modal-title" onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        {open && (
          <div className="modal__box" style={{ ["--accent" as string]: open.color }}>
            <button className="modal__x" onClick={() => dialog.current?.close()} aria-label="Close">✕</button>
            <div className="modal__top">
              <div className="project__moon" aria-hidden="true" />
              <div><p className="eyebrow accent">{open.tagline}</p><h3 id="modal-title">{open.name}</h3></div>
            </div>
            <p>{open.details}</p>
            <h4>Highlights</h4>
            <ul className="modal__list">{open.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <h4>Built with</h4>
            <ul className="tags">{open.tech.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="btns">
              {open.live && <a className="btn btn--primary" href={open.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
              {open.github && <a className="btn" href={open.github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
              {open.video && <a className="btn" href={open.video} target="_blank" rel="noopener noreferrer">Demo video ↗</a>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
