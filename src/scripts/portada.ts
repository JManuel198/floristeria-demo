import { elegir } from './estado-pedido';
import { calma, deslizar } from './mover';
interface Celebracion { id: string; cinta: string; foto: string }
interface Idea extends Celebracion { flor: string; significado: string }
const { celebraciones, ideas } = JSON.parse(document.querySelector('#datos-portada')!.textContent!) as { celebraciones: Celebracion[]; ideas: Idea[] };
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const dedicatoria = $('#dedicatoria'), explicacion = $('#explicacion'), aviso = $('#aviso-portada'), sinIdeas = $<HTMLButtonElement>('#sin-ideas');
const porOcasion = $('#por-ocasion'), porIdea = $('#por-idea');
const ramos = [...document.querySelectorAll<HTMLImageElement>('.ramo')];
let turno = 0;

async function poner(c: Celebracion) {
  const mio = ++turno;
  const idea = ideas.find((i) => i.id === c.id);
  explicacion.textContent = idea ? `${idea.significado} ¿Lo armamos con ellas?`.replace('ellas', idea.flor === 'Girasoles' ? 'ellos' : 'ellas') : explicacion.dataset.base!;
  aviso.textContent = `La cinta dice: ${c.cinta}`;
  const antes = ramos.find((r) => r.classList.contains('puesto'))!, ahora = ramos.find((r) => r.dataset.foto === c.foto)!;
  ahora.loading = 'eager';
  ramos.forEach((r) => { r.classList.toggle('puesto', r === ahora); if (r === ahora) r.removeAttribute('aria-hidden'); else r.setAttribute('aria-hidden', 'true'); });
  if (calma.matches) { dedicatoria.textContent = c.cinta; return; }
  if (antes !== ahora) {
    antes.animate([{ opacity: 1, visibility: 'visible', transform: 'none' }, { opacity: 0, visibility: 'visible', transform: 'translateY(5%)' }], { duration: 240, easing: 'ease-in' });
    ahora.animate([{ opacity: 0, transform: 'translateY(12%)' }, { opacity: 1, offset: .35 }, { transform: 'none' }], { duration: 760, delay: 130, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  dedicatoria.animate([{ transform: 'none' }, { transform: 'translateX(-110vw)' }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' });
  // Con reloj y no con .finished: el texto cambia aunque el navegador pause la animación
  await new Promise((listo) => setTimeout(listo, 300));
  if (mio !== turno) return;
  dedicatoria.getAnimations().forEach((a) => a.cancel());
  dedicatoria.textContent = c.cinta;
  dedicatoria.animate([{ transform: 'translateX(105vw)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.15,.9,.25,1)' });
}

// La cinta blanca viaja hasta la opción elegida
function marcar(animar = true) {
  for (const f of [porOcasion, porIdea]) {
    if (f.hidden) continue;
    const caja = f.querySelector<HTMLElement>('.opciones')!;
    deslizar(caja.querySelector<HTMLElement>('.marca')!, caja.querySelector<HTMLElement>('.opcion:has(input:checked)'), animar);
    caja.classList.add('lista');
  }
}
new ResizeObserver(() => marcar(false)).observe($('#portada-form'));

const marcada = (n: string) => document.querySelector<HTMLInputElement>(`[name=${n}]:checked`);
document.querySelectorAll<HTMLInputElement>('[name=celebracion]').forEach((r) => r.addEventListener('change', () => { marcar(); void poner(celebraciones.find((c) => c.id === r.value)!); }));
document.querySelectorAll<HTMLInputElement>('[name=idea]').forEach((r) => r.addEventListener('change', () => { marcar(); void poner(ideas.find((c) => c.id === r.value)!); }));

// "No tengo ideas" cambia la pregunta: de la ocasión a lo que se quiere decir
sinIdeas.addEventListener('click', () => {
  const abrir = porIdea.hidden;
  porIdea.hidden = !abrir;
  porOcasion.hidden = abrir;
  sinIdeas.setAttribute('aria-expanded', String(abrir));
  sinIdeas.textContent = abrir ? 'Volver a las ocasiones' : 'No tengo ideas';
  const r = abrir ? marcada('idea') ?? document.querySelector<HTMLInputElement>('[name=idea]')! : marcada('celebracion')!;
  r.checked = true;
  r.focus({ preventScroll: true });
  marcar(false);
  if (!calma.matches) (abrir ? porIdea : porOcasion).animate([{ opacity: 0, transform: `translateX(${abrir ? 40 : -40}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  if (abrir) document.querySelector('.portada')!.scrollIntoView({ block: 'start' });
  void poner((abrir ? ideas : celebraciones).find((c) => c.id === r.value)!);
});

const llevar = () => porIdea.hidden
  ? { ocasion: marcada('celebracion')!.value }
  : (({ flor, cinta }) => ({ regalo: 'ramo', modelo: '', flor, frase: cinta }))(ideas.find((i) => i.id === marcada('idea')!.value)!);
$('#empezar').addEventListener('click', () => elegir(llevar(), 0));
$('#para-hoy').addEventListener('click', () => elegir({ ...llevar(), cuando: 'hoy' }, 0));
