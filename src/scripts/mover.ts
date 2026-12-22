/** Movimiento compartido. Con "reducir movimiento" todo cambia al instante. */
export const calma = matchMedia('(prefers-reduced-motion: reduce)');
export const SUAVE = 'cubic-bezier(.2,.8,.2,1)';

/** Lleva la marca (cinta de selección) hasta la opción elegida. */
export function deslizar(marca: HTMLElement, destino: HTMLElement | null | undefined, animar = true) {
  if (!destino || !destino.offsetWidth) return;
  marca.style.width = `${destino.offsetWidth}px`;
  marca.style.height = `${destino.offsetHeight}px`;
  const nuevo = `translate(${destino.offsetLeft}px, ${destino.offsetTop}px)`;
  const viejo = getComputedStyle(marca).transform;
  marca.style.transform = nuevo;
  if (animar && !calma.matches && viejo !== 'none') marca.animate([{ transform: viejo }, { transform: nuevo }], { duration: 380, easing: SUAVE });
}

type Clase = 'filtro' | 'ficha';
/** Transición de vista si el navegador la tiene; si no, cambia sin animar. */
export function transicion(clase: Clase, cambiar: () => void): Promise<void> {
  if (!document.startViewTransition || calma.matches || document.hidden) { cambiar(); return Promise.resolve(); }
  const html = document.documentElement;
  html.dataset.vt = clase;
  const t = document.startViewTransition(cambiar);
  t.ready.catch(() => {});
  return t.finished.catch(() => {}).then(() => { if (html.dataset.vt === clase) delete html.dataset.vt; });
}

/** Cada bloque entra una vez, cuando llega a la pantalla. */
export function entradas() {
  const ojo = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    ojo.unobserve(e.target);
    // Una foto se destapa cuando ya está cargada; si falla, se muestra igual
    const img = (e.target as HTMLElement).dataset.entra === 'destapar' ? e.target.querySelector('img') : null;
    if (img) img.loading = 'eager';
    (img ? img.decode().catch(() => {}) : Promise.resolve()).then(() => e.target.classList.add('entro'));
  }), { rootMargin: '0px 0px -4% 0px' });
  document.querySelectorAll('[data-entra]').forEach((n) => ojo.observe(n));
}
