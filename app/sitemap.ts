import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";
import { getBuildInfo } from "@/lib/build";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { date } = await getBuildInfo();
  return [{ url: `${site.url}/`, lastModified: date, changeFrequency: "weekly", priority: 1 }];
}
