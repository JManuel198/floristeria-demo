import negocio from '../data/negocio.json';
// En propuesta no se anuncia el mapa del sitio; el noindex de cada página hace el resto.
export const GET = ({ site }: { site?: URL }) => new Response(`User-agent: *\nAllow: /\n${negocio.propuesta ? '' : `\nSitemap: ${new URL('sitemap.xml', site)}\n`}`);
