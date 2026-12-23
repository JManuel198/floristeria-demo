/** Todo el código de la página, en este orden. Va dentro del HTML para no esperar otra descarga (ver astro.config.mjs). */
import './portada';
import './catalogo';
import './armar';
import './tienda';
import './pulgar';
import './muestra';
import { entradas } from './mover';
import { repetirToques } from './espera';

entradas();
repetirToques();
