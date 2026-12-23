import { estado } from '../lib/horario';
const pintar = () => { document.querySelector('#estado')!.textContent = estado().texto; };
pintar();
setInterval(pintar, 60_000);
