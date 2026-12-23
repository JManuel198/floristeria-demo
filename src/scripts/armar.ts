import datos from '../data/armar.json';
import { ahora, avisoDia } from '../lib/horario';
import { enlace, fechaDe, lineas, llevaGlobo, mensaje, type Pedido } from '../lib/pedido';
import { escribirGlobo } from '../lib/globo';
import { alElegir } from './estado-pedido';
import { calma, SUAVE } from './mover';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const form = $<HTMLFormElement>('#armar-form');
const paneles = [...form.querySelectorAll<HTMLElement>('.panel')];
const navPasos = [...form.querySelectorAll<HTMLButtonElement>('[data-ir]')];
const lista = $<HTMLUListElement>('#lineas'), letras = $<SVGSVGElement>('#letras');
const CLAVE = 'coco-pedido';
let paso = 0;

const uno = (n: string) => String(new FormData(form).get(n) ?? '') || undefined;
function leer(): Pedido {
  return {
    regalo: uno('regalo'), modelo: uno('modelo'), flor: uno('flor'), ocasion: uno('ocasion'), otra: uno('otra'), estilo: uno('estilo'),
    presupuesto: uno('presupuesto'), extras: new FormData(form).getAll('extras').map(String), frase: uno('frase'), tarjeta: uno('tarjeta'),
    cuando: uno('cuando'), fecha: uno('fecha'), entrega: uno('entrega'), zona: uno('zona'),
  };
}
function escribir(p: Partial<Pedido>) {
  for (const [k, v] of Object.entries(p)) {
    const c = form.elements.namedItem(k);
    if (k === 'extras') form.querySelectorAll<HTMLInputElement>('[name=extras]').forEach((x) => { x.checked = (v as string[]).includes(x.value); });
    else if (c instanceof RadioNodeList || (c instanceof HTMLInputElement && c.type === 'radio')) form.querySelectorAll<HTMLInputElement>(`[name=${k}]`).forEach((x) => { x.checked = x.value === v; });
    else if (c instanceof HTMLInputElement || c instanceof HTMLTextAreaElement) c.value = (v as string | undefined) ?? '';
  }
}

/** Una línea que ya no vale se recoge antes de irse. */
function quitarLinea(n: HTMLElement) {
  if (calma.matches || document.hidden || !n.offsetHeight) { n.remove(); return; }
  n.dataset.sale = 'si';
  n.inert = true;
  n.animate([{ height: `${n.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
  setTimeout(() => n.remove(), 220);
}

/** El modelo elegido en el catálogo se ve arriba del primer paso. */
function pintarModelo(nombre?: string) {
  const original = nombre ? [...document.querySelectorAll<HTMLElement>('#muro button')].find((b) => b.dataset.nombre === nombre)?.querySelector('img') : null;
  $('#modelo').hidden = !original;
  if (!original) return;
  const src = original.currentSrc || original.src;
  const img = $<HTMLImageElement>('#modelo-foto');
  if (img.src !== src) img.src = src;
  $('#modelo-nombre').textContent = nombre!;
}

/** Actualiza la cinta sin rehacerla: solo se animan las líneas que cambian. */
function pintar() {
  const p = leer(), ls = lineas(p);
  const previas = new Map([...lista.children].filter((n) => !(n as HTMLElement).dataset.sale).map((n) => [(n as HTMLElement).dataset.clave!, n as HTMLElement]));
  ls.forEach((l, i) => {
    let li = previas.get(l.clave);
    const nueva = !li;
    if (!li) {
      li = document.createElement('li');
      li.dataset.clave = l.clave;
      const b = document.createElement('button');
      b.type = 'button';
      b.append(document.createElement('small'), document.createElement('span'));
      b.addEventListener('click', () => irA(l.paso, true));
      li.append(b);
      if (l.clave === 'modelo' || l.clave === 'flor') {
        const x = document.createElement('button');
        x.type = 'button';
        x.className = 'quitar';
        x.textContent = 'Quitar';
        x.setAttribute('aria-label', `Quitar ${l.etiqueta.toLowerCase()}`);
        x.addEventListener('click', () => { escribir({ [l.clave]: '' }); pintar(); });
        li.append(x);
      }
    }
    previas.delete(l.clave);
    li.querySelector('small')!.textContent = l.etiqueta;
    const valor = li.querySelector('span')!;
    if (!nueva && valor.textContent !== l.valor && !calma.matches && !(document.activeElement instanceof HTMLTextAreaElement) && !document.activeElement?.matches('input.campo'))
      valor.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: SUAVE });
    valor.textContent = l.valor;
    if (lista.children[i] !== li) lista.insertBefore(li, lista.children[i] ?? null);
    if (nueva && !calma.matches) li.animate([{ height: '0px', opacity: 0 }, { height: `${li.offsetHeight}px`, opacity: 1 }], { duration: 380, easing: SUAVE });
  });
  previas.forEach(quitarLinea);

  $('#vacio').hidden = ls.length > 0;
  $('#previa').hidden = !ls.length;
  $('#vaciar').hidden = !ls.length;
  $('#mensaje').textContent = mensaje(p);
  pintarModelo(p.modelo);
  document.dispatchEvent(new CustomEvent('coco:cuenta', { detail: ls.length }));
  const si: Record<string, boolean> = { otra: p.ocasion === 'otra', globo: llevaGlobo(p), otro: p.cuando === 'otro', retiro: p.entrega === 'retiro', delivery: p.entrega === 'delivery' };
  form.querySelectorAll<HTMLElement>('[data-si]').forEach((n) => { n.hidden = !si[n.dataset.si!]; });
  const f = fechaDe(p);
  const nota = f ? avisoDia(f) : '';
  if ($('#aviso-dia').textContent !== nota) $('#aviso-dia').textContent = nota;
  if (p.regalo) $('#error-regalo').hidden = true;
  if (paso === 2) escribirGlobo(letras, p.frase ?? fraseSugerida(p));
  try { sessionStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* navegación privada */ }
}
const fraseSugerida = (p: Pedido) => (datos.frases as Record<string, string>)[p.ocasion ?? 'otra'] ?? 'Para ti';

function irA(n: number, enfocar = false) {
  paso = Math.max(0, Math.min(paneles.length - 1, n));
  paneles.forEach((x, i) => { x.classList.toggle('activo', i === paso); x.classList.toggle('antes', i < paso); });
  $('#avance').style.setProperty('--paso', String(paso));
  navPasos.forEach((b, i) => { b.classList.toggle('hecho', i <= paso); if (i === paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  $('#atras').hidden = paso === 0;
  $('#siguiente').textContent = paso === paneles.length - 1 ? 'Revisar mi regalo' : 'Siguiente';
  if (enfocar) {
    if (form.getBoundingClientRect().top < 0 || form.getBoundingClientRect().top > innerHeight * .5) form.scrollIntoView({ block: 'start' });
    paneles[paso]!.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
  }
  pintar();
}

form.addEventListener('input', pintar);
form.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  // Elegir "Globos" ya incluye el globo; se propone una frase según la ocasión
  if (t.name === 'regalo' && t.value === 'globos') form.querySelector<HTMLInputElement>('[name=extras][value=globo]')!.checked = true;
  // Al cambiar de base, el modelo y la flor de antes ya no valen
  if (t.name === 'regalo') escribir(t.value === 'ramo' ? { modelo: '' } : { modelo: '', flor: '' });
  if (t.name === 'extras' && t.value === 'globo' && t.checked && !uno('frase')) escribir({ frase: fraseSugerida(leer()) });
  pintar();
});
navPasos.forEach((b) => b.addEventListener('click', () => irA(Number(b.dataset.ir))));
$('#siguiente').addEventListener('click', () => {
  if (paso < paneles.length - 1) irA(paso + 1, true);
  else $('#resumen').scrollIntoView({ block: 'center' });
});
$('#atras').addEventListener('click', () => irA(paso - 1, true));
$('#idea-tarjeta').addEventListener('click', () => {
  const p = leer();
  escribir({ tarjeta: (datos.ocasiones.find((o) => o.id === p.ocasion) ?? datos.ocasiones.at(-1)!).tarjeta });
  pintar();
  $('#tarjeta').focus();
});
$('#vaciar').addEventListener('click', () => { form.reset(); escribir({ modelo: '', flor: '' }); irA(0, true); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const p = leer();
  if (!p.regalo) {
    irA(0, true);
    $('#error-regalo').hidden = false;
    form.querySelector<HTMLInputElement>('[name=regalo]')!.focus({ preventScroll: true });
    return;
  }
  const url = enlace(mensaje(p));
  // Si se tocó "Enviar" mientras cargaba, el navegador ya no deja abrir otra pestaña
  if (navigator.userActivation?.isActive === false) location.assign(url);
  else window.open(url, '_blank', 'noopener');
});

$('#modelo-quitar').addEventListener('click', () => { escribir({ modelo: '' }); pintar(); form.querySelector<HTMLInputElement>('[name=regalo]:checked')?.focus({ preventScroll: true }); });

alElegir(({ cambios, paso: n, alInstante }) => {
  if (cambios.regalo === 'globos') cambios.extras = [...new Set([...leer().extras, 'globo'])];
  escribir(cambios);
  irA(n ?? paso);
  form.scrollIntoView({ block: 'start', behavior: alInstante ? 'instant' : 'auto' });
});

$<HTMLInputElement>('#fecha').min = ahora().fecha;
try {
  const guardado = sessionStorage.getItem(CLAVE);
  if (guardado) escribir(JSON.parse(guardado) as Pedido);
} catch { /* nada que recuperar */ }
irA(0);
document.fonts.load('20px Playball').then(pintar, () => {});
