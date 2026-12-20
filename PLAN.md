# Plan de Implementación: Paisaje 3D de Marte (Vite + Three.js)

## Descripción del Objetivo
Construir una escena 3D cinematográfica de la superficie de Marte usando **Vite** y **Three.js**, lista para visualizarse en vivo en el navegador (`npm run dev`), con verificación automatizada mediante `npm run check` usando **Playwright** conectado al navegador Chromium local (`/usr/bin/chromium`, sin descargar navegadores).

La escena incluirá:
- Terreno con dunas marcianas procedurales (ruido fractal / ondas de viento).
- Rocas marcianas dispersas con variación de escala, rotación y sombreado.
- Cielo color caramelo/ocre con gradiente atmosférico y neblina de polvo en suspensión.
- Sol de tarde bajo en el horizonte con luz cálida direccional y sombras suaves (`PCFSoftShadowMap`).
- Las dos lunas de Marte (**Fobos** y **Deimos**) visibles en el cielo.
- Controles orbitales (`OrbitControls`) para explorar la escena en vivo.

---

## Cambios Propuestos

### 1. Configuración del Proyecto y Dependencias
- **`package.json`**:
  - Dependencias: `three`
  - Dependencias de desarrollo: `vite`, `playwright-core`
  - Scripts: `"dev": "vite --host"`, `"build": "vite build"`, `"check": "node scripts/check.mjs"`
- **`index.html`**:
  - Contenedor a pantalla completa (`100vw x 100vh`) con HUD discreto en la esquina inferior izquierda.

### 2. Escena 3D de Marte (`src/main.js`)
- **Renderer y Cámara**: `THREE.WebGLRenderer` con `antialias: true`, `ACESFilmicToneMapping`, sombras suaves (`PCFSoftShadowMap`) y `OrbitControls` con amortiguación (`enableDamping = true`).
- **Cielo y Polvo**:
  - `ShaderMaterial` en una esfera envolvente para el cielo color caramelo/ocre con gradiente hacia el horizonte y brillo solar.
  - `THREE.FogExp2` en tono caramelo/polvo para dar profundidad atmosférica.
  - Sistema de partículas (`THREE.Points`) simulando polvo marciano flotando suavemente con el viento.
- **Terreno (Dunas)**:
  - `PlaneGeometry` de alta subdivisión deformada proceduralmente con funciones trigonométricas + ruido para formar dunas suaves y crestas marcianas, con `vertexColors` en tonos óxido, terracota y arena oscura.
- **Rocas**:
  - Geometrías `DodecahedronGeometry` / `IcosahedronGeometry` deformadas para rocas angulares de distintos tamaños distribuidas sobre el terreno (siguiendo la altura de las dunas) y proyectando sombras.
- **Iluminación**:
  - Luz direccional cálida (sol de tarde bajo) con cámara de sombras amplia y resolución `2048x2048`.
  - `HemisphereLight` (cielo caramelo / suelo óxido) para relleno natural.
  - Disco solar visible en el horizonte.
- **Las Dos Lunas de Marte**:
  - **Fobos** (más grande, cercana e irregular) y **Deimos** (más pequeña y lejana) posicionadas en el cielo con iluminación acorde.

### 3. Verificación Automatizada (`scripts/check.mjs`)
- Lanza `/usr/bin/chromium` en modo headless usando `playwright-core` (sin descargar navegadores).
- Abre `http://localhost:5173`, captura cualquier `console.error` o `pageerror`.
- Espera a que el canvas WebGL renderice, toma una captura de pantalla en `check-screenshot.png` y reporta los errores encontrados.

---

## Plan de Verificación
1. Iniciar el servidor de desarrollo en segundo plano (`npm run dev`).
2. Ejecutar `npm run check` tras cada mejora grande (máximo 3 rondas).
3. Inspeccionar `check-screenshot.png` y verificar que no haya errores de consola y que la captura muestre dunas, rocas, cielo caramelo con polvo, sol de tarde con sombras suaves y las dos lunas de Marte.
