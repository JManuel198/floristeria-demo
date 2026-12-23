import negocio from '../data/negocio.json';
import datos from '../data/armar.json';
import { ahora, sumarDias, fechaLarga } from './horario';

/** Lo que el visitante va eligiendo. Todo es opcional menos el regalo. */
export interface Pedido {
  regalo?: string; modelo?: string; flor?: string; ocasion?: string; otra?: string; estilo?: string; presupuesto?: string;
  extras: string[]; frase?: string; tarjeta?: string; cuando?: string; fecha?: string; entrega?: string; zona?: string;
}
export interface Linea { clave: string; etiqueta: string; valor: string; paso: number }

const limpio = (t?: string) => (t ?? '').replace(/\s+/g, ' ').trim();
const nombre = (lista: { id: string; nombre: string }[], id?: string) => lista.find((x) => x.id === id)?.nombre;
const y = (l: string[]) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`;

export function llevaGlobo(p: Pedido) { return p.regalo === 'globos' || p.extras.includes('globo'); }

export function fechaDe(p: Pedido): string | undefined {
  const hoy = ahora().fecha;
  return p.cuando === 'hoy' ? hoy : p.cuando === 'manana' ? sumarDias(hoy, 1) : p.cuando === 'otro' && p.fecha ? p.fecha : undefined;
}

/** Las líneas del resumen, en el orden en que las lee la tienda. */
export function lineas(p: Pedido): Linea[] {
  const l: Linea[] = [];
  const pon = (clave: string, etiqueta: string, valor: string | undefined, paso: number) => { if (valor) l.push({ clave, etiqueta, valor, paso }); };
  pon('regalo', 'Regalo', datos.regalos.find((r) => r.id === p.regalo)?.enMensaje, 0);
  pon('modelo', 'Parecido a', limpio(p.modelo), 0);
  pon('flor', 'Flores', limpio(p.flor), 0);
  pon('ocasion', 'Ocasión', p.ocasion === 'otra' ? limpio(p.otra) || 'Otra ocasión' : nombre(datos.ocasiones, p.ocasion), 0);
  pon('estilo', 'Colores', p.estilo === datos.sinEstilo.id ? 'Los que elijan ustedes' : nombre(datos.estilos, p.estilo), 1);
  pon('presupuesto', 'Presupuesto', p.presupuesto, 1);
  const extras = p.extras.filter((e) => !(e === 'globo' && p.regalo === 'globos')).map((e) => nombre(datos.extras, e)!.toLowerCase());
  pon('extras', 'Extras', y(extras).replace(/^./, (c) => c.toUpperCase()), 2);
  if (llevaGlobo(p)) pon('frase', 'Texto del globo', limpio(p.frase) && `“${limpio(p.frase)}”`, 2);
  pon('tarjeta', 'Tarjeta', limpio(p.tarjeta) && `“${limpio(p.tarjeta)}”`, 3);
  const f = fechaDe(p);
  pon('fecha', 'Fecha', f && (p.cuando === 'hoy' ? `Hoy, ${fechaLarga(f)}` : p.cuando === 'manana' ? `Mañana, ${fechaLarga(f)}` : fechaLarga(f).replace(/^./, (c) => c.toUpperCase())), 4);
  pon('entrega', 'Entrega', p.entrega === 'retiro' ? 'Lo busco en la tienda' : p.entrega === 'delivery' ? `Delivery${limpio(p.zona) ? `: ${limpio(p.zona)}` : ''}` : undefined, 4);
  return l;
}

export function mensaje(p: Pedido): string {
  const cuerpo = lineas(p).map((x) => `*${x.etiqueta}:* ${x.valor}`).join('\n');
  const cierre = p.cuando === 'hoy' ? '¿Da tiempo para hoy? ¿Qué precio tendría?' : '¿Me confirman si se puede y el precio?';
  return `Hola, Coco Gifts. Quiero pedir un regalo:\n\n${cuerpo}\n\n${cierre}`;
}
const enlace = (texto: string) => `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(texto)}`;

/** Atributos de un enlace a WhatsApp. Mientras sea propuesta no lleva el número: abre la ventana de components/Muestra.astro. */
export const aWhatsapp = (texto: string) => negocio.propuesta ? { href: '#muestra', 'data-muestra': texto } : { href: enlace(texto), target: '_blank', rel: 'noopener' };
/** Lo mismo para llamar por teléfono. */
export const aLlamar = negocio.propuesta ? { href: '#muestra', 'data-muestra': `Llamada al ${negocio.telefonoVisible}`, 'data-llamada': '' } : { href: `tel:+${negocio.telefono}` };

/** Abre WhatsApp con el mensaje escrito; en la propuesta solo lo enseña. */
export function enviar(texto: string) {
  if (negocio.propuesta) document.dispatchEvent(new CustomEvent('muestra', { detail: texto }));
  // Si se tocó "Enviar" mientras cargaba, el navegador ya no deja abrir otra pestaña
  else if (navigator.userActivation?.isActive === false) location.assign(enlace(texto));
  else window.open(enlace(texto), '_blank', 'noopener');
}
