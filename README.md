# Coco Gifts

Web de una página para Coco Gifts, floristería de Acarigua. El visitante arma su regalo y el pedido sale escrito a WhatsApp.

Hecha con Astro, Tailwind CSS y TypeScript. Genera archivos estáticos: no necesita servidor ni base de datos.

## Verla en tu computadora

Hace falta [Node.js](https://nodejs.org) 22.23.4 o posterior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:4321.

Para compilar y ver la versión final:

```bash
npm run build
npm run preview
```

## Cambiar el contenido

Todo está en `src/data/`. No hace falta tocar el diseño.

| Quiero cambiar | Archivo |
|---|---|
| Teléfonos, dirección, horario, pagos, zonas | `negocio.json` |
| Productos del catálogo, precios y orden | `catalogo.json` |
| Opciones de "Arma tu regalo", presupuestos y textos de tarjeta | `armar.json` |
| Ocasiones y ramos de la portada | `celebraciones.json` |
| Sugerencias de "No tengo ideas" | `ideas.json` |
| Cómo se pide, datos de confianza e historia | `recorrido.json` |

Lo que está `[ENTRE CORCHETES]` falta por confirmar.

**Precio.** Cambia `"precio": "[PRECIO]"` por el texto que quieras mostrar, por ejemplo `"precio": "Desde $00"`.

**Foto nueva.** Guárdala en `src/assets/catalogo/` y escribe su nombre, sin `.jpg`, en `"foto"`. La web prepara sola las versiones livianas.

**Un día distinto.** En `negocio.json`, dentro de `"fechas"`: `"AAAA-MM-DD": null` si cierran, o `"AAAA-MM-DD": ["08:30", "12:00"]` si cambian el horario.

## Quitar el aviso de propuesta

En `src/data/negocio.json`, cambia `"propuesta": true` por `false`. Quita la franja de arriba, permite que Google muestre la web y hace que los botones abran el WhatsApp y el teléfono de la tienda. Hazlo solo cuando la tienda la apruebe.

Mientras sea propuesta, ningún botón le escribe ni la llama: se abre una ventana con el mensaje que le llegaría y el aviso "Es una muestra. No se envió nada."

## Publicar

`vercel.json` ya indica cómo compilar en Vercel. Si cambia la dirección de la web, actualiza `site` en `astro.config.mjs`.
