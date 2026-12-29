import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await prisma.globalConfig.findFirst({
    where: { id: "global" },
  });
  if (config && config.sitemapEnabled === false) {
    return new Response("", { status: 404 });
  }

  const pages = await prisma.page.findMany({
    where: {
      noIndex: false,
      visibility: "published",
    },
  });

  const baseUrl = (
    process.env.NEXT_PUBLIC_WEBSITE_URL || "https://lfcsschools.com"
  ).replace(/\/$/, "");
  const now = new Date().toISOString();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // Always include Root / Home
  xml += `  <url>\n    <loc>${baseUrl}/</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

  for (const page of pages) {
    if (page.slug === "home") continue;
    const pathSlug =
      page.slug === "news-and-events" ? "news-&-events" : page.slug;
    const loc = (page.canonicalUrl || `${baseUrl}/${pathSlug}`).replace(
      /&/g,
      "&amp;",
    );
    const priority =
      page.slug === "admissions" || page.slug === "our-school" ? "0.9" : "0.8";
    const changefreq = page.slug === "news-and-events" ? "weekly" : "monthly";

    xml += `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
  }

  // School Franchise city pages
  const cities = await prisma.franchiseCity.findMany({
    where: { isPublished: true, noIndex: false },
    orderBy: { order: "asc" },
  });
  for (const c of cities) {
    const loc = (
      c.canonicalUrl || `${baseUrl}/school-franchise/${c.slug}`
    ).replace(/&/g, "&amp;");
    xml += `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${c.updatedAt.toISOString()}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  }

  // Blog posts that are published and already due
  const posts = await prisma.blogPost.findMany({
    where: {
      isPublished: true,
      noIndex: false,
      publishedAt: { lte: new Date() },
    },
    orderBy: { publishedAt: "desc" },
  });
  for (const p of posts) {
    const loc = (p.canonicalUrl || `${baseUrl}/blog/${p.slug}`).replace(
      /&/g,
      "&amp;",
    );
    xml += `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${p.updatedAt.toISOString()}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  }

  xml += `</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
