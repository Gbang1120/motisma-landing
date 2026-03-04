import { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://motisma.gg";

const cities: Record<string, string[]> = {
  fr: ["geneve", "paris", "lyon", "lausanne", "bruxelles", "marseille", "bordeaux"],
  en: ["london", "manchester", "new-york", "los-angeles", "toronto"],
  de: ["zurich", "berlin", "munich", "vienne"],
};

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/leaderboard`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/legal/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE_URL}/legal/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  // City pages
  for (const [locale, cityList] of Object.entries(cities)) {
    for (const city of cityList) {
      routes.push({
        url: `${BASE_URL}/${locale}/${city}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  }

  return routes;
}
