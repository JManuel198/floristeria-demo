# Coco Gifts: guía del proyecto

Web de una página, estática, en español y pensada primero para teléfono. Astro + Tailwind CSS 4 + TypeScript estricto. La venta termina en un mensaje de WhatsApp.

## Negocio

Datos confirmados el 22-12-2026. La fuente de cada uno está en la ficha del negocio, fuera de este repositorio.

- Coco Gifts, "Flores y Globos". Fundadoras: Maru y Ana. Lema: "¡Tu momento especial en buenas manos!".
- WhatsApp 0414-5596497. Segundo teléfono 0426-5505525. Instagram @cocogifts.ve.
- Av. 13 de Junio, edificio INVERFICA, planta baja, local 2, frente a Pollo Sabroso. Lunes a sábado, 8:30 a 5:30.
- Google la sitúa en Acarigua y su Instagram escribe Araure: falta confirmar.
- $20, $50 y $80 son presupuestos orientativos que ellas publican, no precios.

## Reglas

- No inventar precios, productos, reseñas, zonas, plazos ni historia. Lo que falte va `[ENTRE CORCHETES]`.
- No afirmar entrega el mismo día ni duración de la rosa eterna: no están confirmadas.
- El logo se usa tal cual, a color y sobre blanco. No recolorearlo.
- Contenido solo en `src/data/`. Los componentes no llevan datos del negocio escritos.
- Todo enlace nuevo a WhatsApp o teléfono usa `aWhatsapp()`, `aLlamar` o `enviar()`, de `lib/pedido.ts`. Así la propuesta nunca contacta al negocio.
- `main` no se toca sin permiso. Preguntar antes de commit, push o publicar.

## Recorrido

Portada → Cómo se pide → Catálogo → Arma tu regalo → Historia → Tienda. Primero para quien no los conoce; la historia va después.

| Pieza | Archivo |
|---|---|
| Portada: ocasión, "No tengo ideas" y "Es para hoy" | `components/Portada.astro`, `scripts/portada.ts` |
| Pasos, cinta con el resumen y botones fijos en teléfono | `components/Armar.astro`, `scripts/armar.ts` |
| Mensaje y líneas del pedido | `lib/pedido.ts` |
| Abierto o cerrado y avisos por fecha, en hora de Venezuela | `lib/horario.ts` |
| Filtros, ficha y "Quiero uno así" | `components/Catalogo.astro`, `scripts/catalogo.ts` |
| Menú de teléfono, al alcance del pulgar | `components/Pulgar.astro`, `scripts/pulgar.ts` |
| Animaciones compartidas | `scripts/mover.ts`, final de `styles/global.css` |
| Toques hechos antes de que cargue el código | `components/Espera.astro` los guarda, `scripts/espera.ts` los repite |
| Orden de carga del código, dentro del HTML | `scripts/inicio.ts` |
| Muestra que no envía: ventana con el mensaje | `lib/pedido.ts`, `scripts/muestra.ts`, `components/Muestra.astro` |
| `noindex`, aviso y datos para compartir | `layouts/Base.astro` |

La portada y el catálogo pasan elecciones al armador con `elegir()` (`scripts/estado-pedido.ts`).

## Sistema visual

La idea es una cinta: cruza el ramo en la portada, avanza con los pasos, cuelga como resumen y termina los botones en punta.

| Token | Valor | Uso |
|---|---|---|
| `rosa` | `#d6487a` | Color principal: portada, botones, pie |
| `rosa-oscuro` | `#9c1a50` | Vino del logo: cintas, selección, texto blanco pequeño |
| `tinta` | `#3d1c0d` | Texto, del marrón del logo |
| `suave` | `#6a4636` | Texto secundario |
| `neutro` | `#fbedf2` | Fondo del catálogo |
| `piedra` | `#f0c7d8` | Líneas y bandas sin elegir |

- Blanco sobre `rosa` solo desde 19 px en negrita; más pequeño, sobre `rosa-oscuro`.
- Letra: Schibsted Grotesk. Playball solo en el texto del globo.
- Botones rectos con `.lazo`. Todo lo que se toca mide 44 px o más.

## Movimiento

- Cada animación acompaña un cambio: ocasión, paso, filtro, ficha o sección.
- Con "reducir movimiento" todo cambia al instante. Mantenerlo en lo nuevo.
- Las transiciones de vista son una mejora: sin ellas la web funciona igual.
- `viewTransitionName` se pone solo mientras dura el cambio y se retira al terminar.

## Antes de entregar un cambio

1. `npm run build` (incluye la revisión de tipos).
2. Probar sobre la versión compilada a 360, 390, 768 y 1440 px: cumpleaños, regalo para hoy y "No tengo ideas".
3. Leer el mensaje de WhatsApp sin enviarlo.
4. Repetir un pedido tocando antes de que cargue el código, con la red lenta. Si se añade un enlace que dependa de JavaScript, incluirlo en la lista de `Espera.astro`; los botones ya entran solos.
