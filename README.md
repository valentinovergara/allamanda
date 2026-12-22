<img src="assets/icon-192.png" width="96" alt="Ícono de Allamanda viva">

# Allamanda viva

Una *Allamanda cathartica* 3D e interactiva que corre en el navegador: hazla crecer, florecer, cambia sus colores y su luz, y revélala como una foto. Hecha por [Oh! Valentino](https://oh-valentino.com/lab).

![Flor de cerca en modo foto](assets/og.jpg)

## Qué hace

- **Planta:** floración, crecimiento, cantidad de flores, frondosidad, viento y rocío. Tres soportes: arco, obelisco y celosía.
- **Color:** siete variedades, más colores libres para pétalos, borde, garganta y follaje. La primera es la de mi jardín, con la textura real de sus pétalos.
- **Luz:** seis momentos listos, más hora, dirección, nubes, intensidad, temperatura y foco cálido, en jardín o estudio.
- **Modo foto:** con la cámara quieta acumula 480 muestras (270 en el celular). La luz atraviesa pétalos y hojas, el fondo se desenfoca como en un lente y la imagen se guarda en PNG.
- **Contraluz:** de cerca, busca la flor y el ángulo donde el sol la ilumina por detrás.
- **Idioma según el país:** español, inglés o portugués.
- **Log:** el historial del proyecto, dentro de la misma página.

## Cómo usarla

Necesita un servidor local, porque los módulos no cargan con doble clic sobre `index.html`:

```bash
python3 -m http.server 8000
```

Luego abre `http://localhost:8000`. También funciona dentro de `htdocs` en XAMPP. No hay nada que instalar ni compilar.

## Publicar en GitHub Pages

**Settings → Pages → Deploy from a branch → `main` / root.** Queda en `https://valentinovergara.github.io/allamanda/`.

## Agregar una entrada al log

Edita `logs.json` y pon la entrada nueva de primera. La versión de arriba es la que aparece en el pie de la página.

```json
{
  "version": "1.1.0",
  "date": "2027-01-15",
  "title": { "es": "Título", "en": "Title", "pt": "Título" },
  "notes": { "es": ["Qué cambió"], "en": ["What changed"], "pt": ["O que mudou"] }
}
```

## Idioma

El país se deduce de la zona horaria del dispositivo, sin consultar la IP ni usar servicios externos. Países hispanohablantes ven español; los de habla portuguesa, portugués; el resto, inglés. Se puede cambiar en el pie y se recuerda. Los textos están en `js/i18n.js`.

## Archivos

| Ruta | Qué es |
|---|---|
| `index.html` | Estructura de la página |
| `css/style.css` | Estilos |
| `js/main.js` | Planta, escena, luz y modo foto |
| `js/i18n.js` | Textos y detección de idioma |
| `logs.json` | Historial del proyecto |
| `assets/` | Ícono, logo, textura de pétalos y fuentes |
| `vendor/` | three.js 0.170 (licencia MIT) |

La fuente es Google Sans (SIL Open Font License, en `assets/fonts/OFL.txt`) y los íconos son de Lucide (licencia ISC, en `assets/LICENSE-lucide.txt`).
