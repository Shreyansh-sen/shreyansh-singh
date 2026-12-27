import { XMLParser } from "fast-xml-parser";
import { blog } from "@/content/site";

export type Post = {
  title: string;
  description: string;
  url: string;
  date: string; // ISO
  tags: string[];
};

// Shown if the feed can't be reached at build/revalidate time.
const fallback: Post[] = [
  {
    title: "Random Variables: Turning Outcomes into Numbers",
    description:
      "Learn what a random variable is, how to calculate expected value and variance, and why two servers with the same average can behave differently.",
    url: "https://sensei-shreyansh.hashnode.dev/random-variables-turning-outcomes-into-numbers",
    date: "2026-12-17T17:21:39.000Z",
    tags: ["statistics", "probability", "Data Science"],
  },
];

const asArray = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/**
 * Reads the Hashnode RSS feed on the server (no CORS issues, no third-party proxy).
 * Runs at build time (static export). The GitHub Actions workflow rebuilds daily,
 * so new posts appear on the live site automatically within a day.
 */
export async function getPosts(limit = 6): Promise<Post[]> {
  try {
    const res = await fetch(`https://${blog.host}/rss.xml`);
    if (!res.ok) throw new Error(`RSS ${res.status}`);
    const xml = new XMLParser({ ignoreAttributes: true, cdataPropName: false }).parse(await res.text());
    const items = asArray(xml?.rss?.channel?.item);
    const posts: Post[] = items.slice(0, limit).map((it: Record<string, unknown>) => ({
      title: String(it.title ?? ""),
      description: String(it.description ?? "").replace(/<[^>]+>/g, "").slice(0, 220),
      url: String(it.link ?? ""),
      date: new Date(String(it.pubDate ?? "")).toISOString(),
      tags: asArray(it.category as string | string[]).map(String).slice(0, 3),
    }));
    return posts.length ? posts : fallback;
  } catch {
    return fallback;
  }
}
