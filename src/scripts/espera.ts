/**
 * Con internet lento se ve la web antes de que funcione. Un script en la
 * cabecera (Espera.astro) guarda lo que se toque mientras tanto y aquí se repite
 * en orden. Tiene que llamarse el último, con todo lo demás ya cargado.
 */
interface Toque { n: HTMLElement; tipo: 'click' | 'input' | 'change'; valor?: string; marcado?: boolean }
declare global { interface Window { cocoEspera?: { cola: Toque[]; soltar: () => void } } }

export function repetirToques() {
  const espera = window.cocoEspera;
  if (!espera) return;
  espera.soltar();
  delete window.cocoEspera;
  const alto = scrollY;
  for (const { n, tipo, valor, marcado } of espera.cola) {
    n.classList.remove('espera');
    if (tipo === 'click') { n.click(); continue; }
    const c = n as HTMLInputElement;
    if (c.type === 'radio' || c.type === 'checkbox') c.checked = marcado!;
    else if (c.value !== valor) c.value = valor!;
    c.dispatchEvent(new Event('input', { bubbles: true }));
    c.dispatchEvent(new Event('change', { bubbles: true }));
  }
  // Si lo último fue elegir una opción, la página no se mueve de donde está
  if (espera.cola.length && espera.cola.at(-1)!.tipo !== 'click') scrollTo({ top: alto, behavior: 'instant' });
}
