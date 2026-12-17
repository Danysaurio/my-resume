# Portafolio de Daniel Zavala

Portafolio bilingüe en www.danizavala.com. Usa Next.js 16 con App Router, React 19 y TypeScript. El alias `@/` apunta a `src/`.

## Desarrollo y verificación

- Usa `npm run dev` en primer plano o `./dev.sh` en segundo plano con reinicio automático. Consulta `./dev.sh status` y `./dev.sh logs` antes de iniciar otra instancia.
- Para cambios de código, ejecuta `npm run lint` sobre `src/` y `npm run build` para verificar tipos y compilación. No hay un script `npm test`.
- Las entradas de `src/app/(es)/` y `src/app/en/` comparten `Home.tsx` y `SiteLayout.tsx`. Define el origen en `src/arcade/site.mjs` y los metadatos en `src/app/seo.ts`. Comprueba `robots.txt` y el sitemap con las 12 URL canónicas y sus alternativas recíprocas.
- El prototipo aprobado está en `plan/cv-interactivo/dz-3d/` y queda fuera de Git. La portada debe funcionar sin ese directorio ni el servidor del prototipo.

## Casos de estudio

- La portada, las rutas y el sitemap comparten el orden de `src/arcade/projects.ts`. Mantén enlaces HTML a cada caso y la vuelta a `/#work` o `/en#work` con navegación de documento para reiniciar la escena 3D.
- En `src/app/proyectos/`, los cinco casos comparten `CaseFrame.tsx`, `case.css`, `robotStage.js` y `ProjectPage.tsx`. Verifica el idioma de cada URL en el HTML inicial, el cambio de idioma, la imagen social de 1200 × 630 en `public/work/<slug>/preview.png` y el sitemap.
- Denticita, Merkurio, Vicoria e INGEN comparten `study/CaseStudy.tsx`. Edita las historias y capturas en `study/data.ts` y los flujos interactivos en `study/missions.ts`. Mantén los datos simulados separados de los resultados del producto.
- MenúDigitales conserva su propia galería y lógica de pedidos en `menudigitales/`. La Leña es una simulación y las cifras corresponden a un solo restaurante real. El prototipo aprobado está en `plan/cv-interactivo/menudigitales/`.

## Contenido en español e inglés

- Actualiza ambos idiomas en `src/arcade/content.json` con las mismas claves y el mismo orden de experiencia y proyectos. La URL determina el idioma desde el servidor. Usa `pagePath` para enlazar las versiones en español (`/`, `/proyectos/…`) e inglés (`/en`, `/en/projects/…`). Conserva los enlaces HTML del selector de idioma y los PDF correspondientes.
- En `src/arcade/projects.ts`, conserva el orden de nombres, etiquetas, enlaces, tecnologías y fotos. Sincroniza ese orden con `details` en ambos idiomas y las reacciones de `arcade.js`. Las imágenes están en `public/work/` y los PDF y fuentes en `public/arcade/`.
- La portada Arcade utiliza sus propios estilos y datos. Los componentes de la versión anterior, `src/locales/` y `src/app/globals.css` no controlan esta vista.

## Robot y controles

- `src/arcade/ArcadeRuntime.tsx` carga en cliente los controles y el respaldo SVG de `arcade.js`, seguidos del visor Three.js de `player.js` cuando `loadPlayer.ts` detecta tiempo libre o una interacción. Mantén sincronizados los selectores del DOM y las secciones `home`, `work`, `experience` y `contact` con `track` y `refresh`.
- Cada landing identifica a DZ-01 con `data-project` en `CaseFrame.tsx`. En portada, `arcade.js` pasa el proyecto seleccionado al visor durante Proyectos. Al salir vuelve el robot azul con desgaste. Reutiliza la misma escena y los accesorios de cada personaje al cambiar la selección.
- Los nombres, las acciones bilingües y sus duraciones están en `src/arcade/roles.ts`, los accesorios y movimientos en `costumes.js` y el desgaste en `finish.js` con `public/robot/surfaces.webp`. El prototipo de referencia de los personajes está en `plan/cv-interactivo/roles/`.
- El modelo editable es `scripts/robot/DZ-01.blend`. Exporta a `public/robot/DZ-01.glb` conservando los nombres de los nodos y la animación. La portada inserta directamente `public/robot/robot-master.svg` como respaldo sin WebGL. La [guía del robot](scripts/robot/README.md) describe cómo reconstruir el dibujo.
- Al cambiar interacciones, prueba el armado y desarmado al desplazarse, los cinco proyectos, el teclado, la vista compacta móvil y el movimiento reducido. Comprueba el cambio de idioma y las dos descargas de CV.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
