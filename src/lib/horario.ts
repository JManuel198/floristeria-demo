import negocio from '../data/negocio.json';

type Tramo = string[] | null;
const minutos = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** Horas de apertura de una fecha AAAA-MM-DD, o null si está cerrado. */
export function horasDe(fecha: string): Tramo {
  const fechas = negocio.horario.fechas as Record<string, Tramo>;
  if (fecha in fechas) return fechas[fecha] ?? null;
  return (negocio.horario.semana as Tramo[])[new Date(`${fecha}T12:00:00Z`).getUTCDay()] ?? null;
}
export function hora12(t: string) {
  const n = Number(t.slice(0, 2));
  return `${n % 12 || 12}:${t.slice(3)} ${n < 12 ? 'a. m.' : 'p. m.'}`;
}
/** Fecha y hora actuales en Venezuela (UTC-4, sin cambio de horario). */
export function ahora(base = new Date()) {
  const d = new Date(base.getTime() - 4 * 3600_000);
  return { fecha: d.toISOString().slice(0, 10), minuto: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
export function sumarDias(fecha: string, n: number) {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function fechaLarga(fecha: string) {
  return new Date(`${fecha}T12:00:00Z`).toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '');
}
export function estado(base = new Date()) {
  const { fecha, minuto } = ahora(base);
  const hoy = horasDe(fecha);
  if (hoy && minuto >= minutos(hoy[0]!) && minuto < minutos(hoy[1]!)) return { abierto: true, texto: `Abierto, cierra a las ${hora12(hoy[1]!)}` };
  if (hoy && minuto < minutos(hoy[0]!)) return { abierto: false, texto: `Cerrado, abre hoy a las ${hora12(hoy[0]!)}` };
  for (let i = 1; i < 8; i++) {
    const f = sumarDias(fecha, i), t = horasDe(f);
    if (!t) continue;
    const dia = i === 1 ? 'mañana' : `el ${fechaLarga(f).split(' ')[0]}`;
    return { abierto: false, texto: `Cerrado, abre ${dia} a las ${hora12(t[0]!)}` };
  }
  return { abierto: false, texto: 'Cerrado' };
}
/** Aviso para el día elegido. No promete plazos: eso lo confirma la tienda. */
export function avisoDia(fecha: string, base = new Date()): string {
  const { fecha: hoy, minuto } = ahora(base), t = horasDe(fecha);
  if (!t) return 'Ese día la tienda no abre. Elige otro, o pregúntalo por WhatsApp.';
  if (fecha !== hoy) return '';
  if (minuto >= minutos(t[1]!)) return `Por hoy ya cerraron. ${estado(base).texto.replace('Cerrado, abre', 'Abren')}`;
  return `La tienda cierra hoy a las ${hora12(t[1]!)} Envíalo cuanto antes y te dicen si da tiempo.`;
}
