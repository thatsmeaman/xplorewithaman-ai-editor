export async function searchStock(query: string) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  const url = new URL("https://api.pexels.com/videos/search");
  url.searchParams.set("query", query); url.searchParams.set("per_page", "5");
  url.searchParams.set("orientation", "portrait");
  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) throw new Error(`Pexels error ${res.status}`);
  const data = await res.json();
  return (data.videos || []).map((v: any) => ({
    provider: "pexels", providerAssetId: String(v.id), downloadUrl: v.video_files?.[0]?.link || null,
    previewUrl: v.image || null, description: v.url || query,
    licenseNote: "Verify current license/attribution requirements before publication."
  }));
}
