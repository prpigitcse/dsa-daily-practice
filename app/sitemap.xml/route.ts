import { getAllProblems } from "@/lib/parsePracticeStructure";

const baseUrl = "https://algo.ppradosh.com";

export function GET() {
    const problems = getAllProblems();

    const problemUrls = problems
        .map(
            (p) => `
  <url>
    <loc>${baseUrl}${p.href}</loc>
  </url>`
        )
        .join("");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}</loc>
  </url>
  <url><loc>${baseUrl}/privacy</loc></url>
  <url><loc>${baseUrl}/sitemap</loc></url>${problemUrls}
</urlset>`;

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
    });
}
