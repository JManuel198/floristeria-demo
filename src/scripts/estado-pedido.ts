import type { Pedido } from '../lib/pedido';

/** La portada y el catálogo le pasan elecciones al armador por aquí. */
export interface Eleccion { cambios: Partial<Pedido>; paso?: number; alInstante?: boolean }
const EVENTO = 'coco:elegir';
export function elegir(cambios: Partial<Pedido>, paso?: number, alInstante = false) {
  document.dispatchEvent(new CustomEvent<Eleccion>(EVENTO, { detail: { cambios, paso, alInstante } }));
}
export function alElegir(f: (e: Eleccion) => void) {
  document.addEventListener(EVENTO, (e) => f((e as CustomEvent<Eleccion>).detail));
}
