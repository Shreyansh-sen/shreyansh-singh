import { sections } from "@/content/site";

/**
 * Turns the page scroll position into a continuous "stage":
 *   0 = hero, 1 = about, 2 = experience … with fractions while flying between them.
 * The camera holds still while you read a section and only flies during the last
 * screen before the next section — so you never sit on an empty transition.
 */
let tops: number[] = [];
let vh = 1;

export function measureSections() {
  vh = window.innerHeight;
  tops = sections.map(({ id }) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
}

export function scrollStage(y = window.scrollY) {
  if (!tops.length) measureSections();
  for (let i = 0; i < tops.length - 1; i++) {
    const next = tops[i + 1];
    // hero → sun is the long "dive"; the rest are one-screen flights
    const win = i === 0 ? Math.max(vh, next - vh * 0.3) : vh * 0.95;
    const start = next - win;
    if (y < start) return i;
    if (y < next) return i + (y - start) / win;
  }
  return tops.length - 1;
}
