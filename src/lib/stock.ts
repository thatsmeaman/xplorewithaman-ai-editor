export type StockResult = {
  provider: "pexels" | "storyblocks";
  providerAssetId: string;
  description: string;
  previewUrl: string | null;
  downloadUrl: string | null;
  width?: number;
  height?: number;
  licenseNote: string;
};

export async function searchPexels(query: string): Promise<StockResult[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  const url = new URL("https://api.pexels.com/videos/search");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", "8");
  url.searchParams.set("orientation", "portrait");
  const response = await fetch(url, { headers: { Authorization: key }, cache: "no-store" });
  if (!response.ok) throw new Error(`Pexels search failed: ${response.status}`);
  const data = await response.json();
  return (data.videos ?? []).map((v: any) => {
    const file = (v.video_files ?? []).sort((a: any, b: any) =>
      Math.abs((a.width / a.height) - 0.5625) - Math.abs((b.width / b.height) - 0.5625)
    )[0];
    return {
      provider: "pexels" as const,
      providerAssetId: String(v.id),
      description: v.url || query,
      previewUrl: v.image || null,
      downloadUrl: file?.link || null,
      width: file?.width,
      height: file?.height,
      licenseNote: "Verify current Pexels license and API attribution requirements before publication.",
    };
  });
}

/**
 * Storyblocks access is contract-specific. Implement this adapter only against
 * the endpoint, auth scheme and permitted use supplied in your approved account.
 * Deliberately does not guess endpoints or scrape the consumer website.
 */
export async function searchStoryblocks(_query: string): Promise<StockResult[]> {
  if (!process.env.STORYBLOCKS_API_KEY || !process.env.STORYBLOCKS_API_BASE_URL) return [];
  throw new Error("Storyblocks adapter requires your contracted API specification; configure the exact endpoint/auth contract before enabling.");
}

export async function searchStock(query: string): Promise<StockResult[]> {
  const [pexels, storyblocks] = await Promise.all([
    searchPexels(query),
    searchStoryblocks(query).catch(() => []),
  ]);
  return [...storyblocks, ...pexels];
}
