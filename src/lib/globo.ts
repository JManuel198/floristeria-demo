const NS = 'http://www.w3.org/2000/svg';

/** Reparte la frase en hasta tres líneas parejas. */
function repartir(frase: string): string[] {
  const p = frase.trim().split(/\s+/).filter(Boolean);
  if (!p.length) return [];
  let mejor = [p.join(' ')], nota = Infinity;
  const probar = (ls: string[]) => {
    const n = Math.max(...ls.map((l) => l.length)) * (ls.length === 1 ? 1.25 : 1) + ls.length * 2.6;
    if (n < nota) { nota = n; mejor = ls; }
  };
  probar(mejor);
  for (let i = 1; i < p.length; i++) {
    probar([p.slice(0, i).join(' '), p.slice(i).join(' ')]);
    for (let j = i + 1; j < p.length; j++) probar([p.slice(0, i).join(' '), p.slice(i, j).join(' '), p.slice(j).join(' ')]);
  }
  return mejor;
}

/** Escribe la frase sobre el globo: cada línea se curva según su altura en la esfera. */
export function escribirGlobo(svg: SVGSVGElement, frase: string) {
  const ls = repartir(frase);
  svg.replaceChildren();
  if (!ls.length) return;
  const medir = document.createElementNS(NS, 'text');
  medir.setAttribute('font-size', '10');
  svg.append(medir);
  const anchos = ls.map((l) => { medir.textContent = l; return medir.getComputedTextLength() / 10; });
  medir.remove();
  const alto = (i: number, c: number) => (i - (ls.length - 1) / 2) * c * 1.02;
  let cuerpo = ls.length === 1 ? 27 : ls.length === 2 ? 24 : 20;
  for (let v = 0; v < 40 && !ls.every((_, i) => anchos[i]! * cuerpo <= 2 * Math.sqrt(Math.max(0, 42 ** 2 - (Math.abs(alto(i, cuerpo)) + cuerpo * .3) ** 2))); v++) cuerpo *= .96;
  ls.forEach((l, i) => {
    const y = 51 + alto(i, cuerpo) + cuerpo * .28, comba = alto(i, cuerpo) * .28 - 2;
    const camino = document.createElementNS(NS, 'path'), texto = document.createElementNS(NS, 'text'), tp = document.createElementNS(NS, 'textPath');
    camino.id = `renglon-${i}`;
    camino.setAttribute('fill', 'none');
    camino.setAttribute('d', `M2 ${y - comba} Q50 ${y + comba} 98 ${y - comba}`);
    texto.setAttribute('font-size', cuerpo.toFixed(2));
    tp.setAttribute('href', `#${camino.id}`);
    tp.setAttribute('startOffset', '50%');
    tp.textContent = l;
    texto.append(tp);
    svg.append(camino, texto);
  });
}
