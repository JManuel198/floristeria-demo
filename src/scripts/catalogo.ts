import { elegir } from './estado-pedido';
import { deslizar, transicion } from './mover';
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const piezas = [...document.querySelectorAll<HTMLLIElement>('#muro li')];
const muro = $('#muro'), filtros = $('#filtros');
const verTodos = $('#ver-todos'), ficha = $<HTMLDialogElement>('#ficha');
let todos = false, actual: DOMStringMap = {}, abierta: HTMLElement | null = null;

const marcar = (animar = true) => {
  deslizar(filtros.querySelector<HTMLElement>('.marca')!, filtros.querySelector<HTMLElement>('.opcion:has(input:checked)'), animar);
  filtros.classList.add('lista');
};
new ResizeObserver(() => marcar(false)).observe(filtros);

const enPantalla = (n: Element) => { const c = n.getBoundingClientRect(); return c.width > 0 && c.right > 0 && c.left < innerWidth && c.bottom > 0 && c.top < innerHeight; };
/** Solo se nombran las fotos mientras dura el cambio, y solo las que se ven. */
function nombrar(si: boolean) {
  piezas.forEach((p, i) => { p.style.viewTransitionName = si && enPantalla(p) ? `regalo-${i}` : ''; p.style.setProperty('view-transition-class', 'regalo'); });
}
let turno = 0;
function filtrar(despues?: () => void) {
  const mio = ++turno, g = document.querySelector<HTMLInputElement>('[name=grupo]:checked')!.value;
  marcar();
  filtros.querySelector<HTMLElement>('.opcion:has(input:checked)')!.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  muro.classList.add('entro');
  nombrar(true);
  void transicion('filtro', () => {
    piezas.forEach((p) => { p.hidden = g !== 'todo' && !p.dataset.grupos!.split(' ').includes(g); });
    muro.classList.toggle('todos', todos || g !== 'todo');
    muro.scrollLeft = 0;
    verTodos.hidden = g !== 'todo' || todos;
    nombrar(true);
    despues?.();
  }).then(() => { if (mio === turno) nombrar(false); });
}
document.querySelectorAll('[name=grupo]').forEach((r) => r.addEventListener('change', () => filtrar()));
verTodos.addEventListener('click', () => { todos = true; filtrar(() => document.querySelector<HTMLElement>('#muro .resto button')?.focus({ preventScroll: true })); });

/** La foto tocada crece hasta la ficha y al cerrar vuelve a su sitio. */
const fotoFicha = $<HTMLImageElement>('#ficha-foto');
function abrir(b: HTMLElement) {
  abierta = b.querySelector('img');
  abierta!.style.viewTransitionName = 'foto';
  return transicion('ficha', () => {
    abierta!.style.viewTransitionName = '';
    fotoFicha.style.viewTransitionName = 'foto';
    ficha.style.viewTransitionName = 'ficha';
    ficha.showModal();
  });
}
function cerrar(despues?: () => HTMLElement | null | undefined) {
  if (!ficha.open) return;
  fotoFicha.style.viewTransitionName = 'foto';
  ficha.style.viewTransitionName = 'ficha';
  let destino: HTMLElement | null | undefined;
  void transicion('ficha', () => {
    fotoFicha.style.viewTransitionName = ficha.style.viewTransitionName = '';
    ficha.close();
    destino = despues ? despues() : abierta;
    if (destino && enPantalla(destino)) destino.style.viewTransitionName = 'foto';
  }).then(() => { if (destino) destino.style.viewTransitionName = ''; });
}

piezas.forEach((p) => p.querySelector('button')!.addEventListener('click', (e) => {
  const b = e.currentTarget as HTMLButtonElement;
  actual = b.dataset;
  const img = fotoFicha;
  img.src = b.querySelector('img')!.currentSrc;
  img.alt = actual.detalle!;
  const grande = new Image();
  grande.src = actual.grande!;
  const lista = grande.decode().then(() => true, () => false);
  $('#ficha-nombre').textContent = actual.nombre!;
  $('#ficha-detalle').textContent = actual.detalle!;
  $('#ficha-precio').textContent = `Precio: ${actual.precio}`;
  // La foto grande entra cuando la animación ya paró, para que no dé tirones
  void abrir(b).then(() => lista).then((ok) => { if (ok && actual.foto === b.dataset.foto) img.src = grande.src; });
}));
ficha.addEventListener('click', (e) => { if (e.target === ficha) cerrar(); });
ficha.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); });
$('#cerrar').addEventListener('click', () => cerrar());
// "Quiero uno así": la foto viaja hasta el pedido
$('#uno-asi').addEventListener('click', () => cerrar(() => {
  elegir({ regalo: actual.regalo, modelo: actual.nombre, flor: '' }, 0, true);
  return document.querySelector<HTMLElement>('#modelo-foto');
}));
