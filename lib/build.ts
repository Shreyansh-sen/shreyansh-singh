/** Build date, used for the footer year, sitemap and structured data. */
export async function getBuildInfo() {
  const now = new Date();
  return { year: now.getFullYear(), date: now.toISOString().slice(0, 10) };
}
