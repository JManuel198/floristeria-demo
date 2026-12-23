import { calma, deslizar } from './mover';
const nav = document.querySelector<HTMLElement>('#pulgar')!, marca = nav.querySelector<HTMLElement>('.marca')!, armar = document.querySelector<HTMLElement>('#pulgar-armar')!;
const enlaces = [...nav.querySelectorAll<HTMLElement>('a')];

// La sección actual es la que cruza el centro de la pantalla
const ojo = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const id = e.target.id;
  document.querySelector('#armar')!.classList.toggle('dentro', id === 'armar');
  nav.classList.toggle('fuera', e.target.matches('.portada') || id === 'armar');
  enlaces.forEach((a) => { if (a.dataset.sitio === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  const actual = enlaces.find((a) => a.dataset.sitio === id);
  marca.style.opacity = actual ? '1' : '0';
  deslizar(marca, actual);
}), { rootMargin: '-50% 0px -49% 0px' });
document.querySelectorAll('.portada, .como, #catalogo, #armar, #historia, #tienda').forEach((n) => ojo.observe(n));

let antes = 0;
document.addEventListener('coco:cuenta', (e) => {
  const n = (e as CustomEvent<number>).detail;
  armar.textContent = n ? `Tu regalo (${n})` : 'Arma el tuyo';
  if (n > antes && !calma.matches) armar.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  antes = n;
});
