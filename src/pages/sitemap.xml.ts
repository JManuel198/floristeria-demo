export const GET = ({ site }: { site?: URL }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site!.href}</loc></url></urlset>\n`,
  { headers: { 'Content-Type': 'application/xml' } },
);
