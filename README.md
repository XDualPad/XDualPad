
# XDualPad — Sitio Web Estático

Sitio web estático informativo y de descargas para **XDualPad** (aplicación de simulación de control de Xbox nativo para PC con Windows y futura app complementaria para Android).

## Estructura del proyecto

- `index.html` — Página principal estática (sin dependencias de compilación).
- `styles.css` — Diseño minimalista y sobrio en tonos grafito mate con acento azul de precisión.
- `app.js` — Configuración centralizada de descargas (`DOWNLOAD_CONFIG`) e interactividad del panel de telemetría (sticks, gatillos LT/RT, pestañas y soporte Web Gamepad API).
- `assets/xdualpad-logo.jpg` — Logo oficial de XDualPad (usado en navegación, favicon y pie de página).
- `assets/mode-standard.jpg`, `assets/mode-shooter.jpg`, `assets/mode-racing.jpg` — Capturas oficiales actualizadas de los tres modos táctiles de XDualPad (Estándar, Shooter/FPS y Carreras); `mode-standard.jpg` se usa también como visual principal en el Hero.
- `downloads/` — Carpeta destinada a alojar el instalador de Windows (`XDualPad-Setup-Windows.exe`).

## Cómo añadir tu instalador de Windows

Tienes dos opciones:

1. **Alojar el archivo en el mismo sitio:**
   Copia tu instalador en `downloads/XDualPad-Setup-Windows.exe`.

2. **Usar una URL externa (recomendado si pesa más de 25 MB, ej. GitHub Releases o CDN):**
   Abre `app.js` y edita el objeto `DOWNLOAD_CONFIG.windows`:
   ```js
   windows: {
     version: '1.0.0',
     size: '24 MB',
     format: 'Instalador (.exe)',
     url: 'https://tu-enlace-directo/XDualPad-Setup-Windows.exe',
     fileName: 'XDualPad-Setup-Windows.exe'
   }
   ```

## Cómo habilitar la app de Android en el futuro

Cuando lances la versión de Android:
1. Actualiza `DOWNLOAD_CONFIG.android` en `app.js`.
2. En `index.html`, reemplaza el `<button id="android-download-btn" disabled>` por un enlace `<a href="downloads/XDualPad-Android.apk" download class="btn btn-primary btn-full">` y cambia la etiqueta `Próximamente` por `Disponible`.

## Publicación gratuita

Al ser 100 % HTML, CSS y JavaScript estático, puedes subir esta carpeta directamente a **GitHub Pages**, **Netlify**, **Cloudflare Pages** o **Vercel** sin pasos de compilación.

