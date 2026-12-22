import type { ImageMetadata } from 'astro';
const todas = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.{webp,jpg}', { eager: true });
/** Busca una foto por su nombre, sin carpeta ni extensión. */
export function foto(nombre: string): ImageMetadata {
  const k = Object.keys(todas).find((r) => r.split('/').at(-1)!.replace(/\.\w+$/, '') === nombre);
  if (!k) throw new Error(`Falta la foto "${nombre}" en src/assets`);
  return todas[k]!.default;
}
