/**
 * Ventana de la propuesta: enseña el mensaje que llegaría, sin enviar nada.
 * Con "propuesta": false no existe la ventana y este código no hace nada.
 */
const ventana = document.querySelector<HTMLDialogElement>('#muestra');
if (ventana) {
  const abrir = (texto: string, llamada = false) => {
    ventana.querySelector('[data-que]')!.textContent = ventana.dataset[llamada ? 'llamada' : 'mensaje']!;
    ventana.querySelector('[data-texto]')!.textContent = texto;
    if (!ventana.open) ventana.showModal();
    ventana.scrollTop = 0;
  };
  document.addEventListener('muestra', (e) => abrir((e as CustomEvent<string>).detail));
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('a[data-muestra]');
    if (!a) return;
    e.preventDefault();
    abrir(a.dataset.muestra!, 'llamada' in a.dataset);
  });
  // Safari todavía no entiende closedby="any": se cierra a mano al tocar fuera
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    ventana.addEventListener('click', (e) => {
      const r = ventana.getBoundingClientRect();
      const dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (e.target === ventana && !dentro) ventana.close();
    });
  }
}
export {};
