"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { runtime } from "@/lib/solar";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
// mobile browsers resize the viewport when the URL bar hides; do not recalculate (and jump) on that
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * All DOM scroll animation in one place. Everything animates transform/opacity only,
 * and content is fully visible without JavaScript (good for SEO and accessibility).
 */
export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    // hero entrance — runs when the intro hands over to the scene
    const heroIn = () => {
      document.documentElement.classList.add("launched");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const split = SplitText.create(".hero__title", { type: "words", mask: "words" });
      // gradient text can't span split words — give each word its own gradient
      const gradWords = (split.words as HTMLElement[]).filter((w) => w.closest(".grad"));
      document.querySelectorAll(".hero__title .grad").forEach((g) => g.classList.remove("grad"));
      gradWords.forEach((w) => w.classList.add("grad"));
      gsap.timeline({ delay: 0.5 })
        .from(split.words, { yPercent: 115, rotate: 4, duration: 1.3, ease: "expo.out", stagger: 0.12 })
        .from(".hero [data-hero]", { y: 16, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, 0.5);
    };
    if (runtime.launched) heroIn();
    else addEventListener("portfolio:launch", heroIn, { once: true });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // hero copy drifts up and fades as the dive into the sun begins
      gsap.to(".hero__inner", {
        yPercent: -18, opacity: 0, ease: "none",
        scrollTrigger: { trigger: "#hero", start: "top top", end: "40% top", scrub: true },
      });

      // section titles: letters rise out of a mask
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        const split = SplitText.create(el, { type: "words,chars", mask: "chars" }); // words keep letters together so lines only break between words
        gsap.from(split.chars, {
          yPercent: 110, opacity: 0, stagger: 0.03, duration: 0.9, ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // content blocks
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%", once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.09, overwrite: true }),
      });

      // experience: the timeline draws itself as you read
      gsap.fromTo(".timeline__fill", { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: ".timeline", start: "top 65%", end: "bottom 65%", scrub: 0.5 },
      });
      gsap.utils.toArray<HTMLElement>(".job").forEach((job) =>
        ScrollTrigger.create({ trigger: job, start: "top 65%", onEnter: () => job.classList.add("is-lit"), onLeaveBack: () => job.classList.remove("is-lit") })
      );

      // stat counters
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const raw = el.dataset.count ?? "0", n = Number(raw), dec = (raw.split(".")[1] ?? "").length, o = { v: 0 };
        gsap.to(o, {
          v: n, duration: 1.6, ease: "power2.out", onUpdate: () => { el.textContent = o.v.toFixed(dec); },
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    });

    // layout can shift once fonts/blog load
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => removeEventListener("portfolio:launch", heroIn);
  });

  return null;
}
