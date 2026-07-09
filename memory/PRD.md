# PRD — Landing Page (OnlyFans Model)

## Problem Statement (Original)
Quiero que crees una landing page para una modelo onlyfans, muy sencilla donde tenga una primera parte de validacion, donde se hace una pregunta aleatoria de una operacion matematica, la cual si es respuesta correctamente se abre el link que dice que es un contenido +18, y un boton que lleva a la pagina de monetizacion.

## User choices
- Sin nombre real — alias/branding enigmático ("Mi lado más salvaje")
- Estilo erótico, muy femenino, luxury/glassmorphism sobre fondos oscuros con acento champagne pink
- Imagen placeholder profesional
- URLs de OnlyFans y monetización aún pendientes (usuario las enviará después)

## Architecture
- Frontend-only React SPA (no backend endpoints added; backend template intacto)
- 2 componentes principales:
  - `ValidationGate` (`/app/frontend/src/components/ValidationGate.js`) — genera operación matemática aleatoria (+, -, ×) y valida respuesta
  - `HeroLanding` (`/app/frontend/src/components/HeroLanding.js`) — pantalla principal con CTAs
- Estado en `App.js`: `isVerified` (boolean). Transición con fade.
- Estilos: Tailwind + CSS custom en `App.css` (glassmorphism, spotlight wine, noise overlay, shake animation)
- Tipografía: Cormorant Garamond (serif luxe) + Outfit (body)

## Core Requirements (static)
1. Age-gate matemático aleatorio como validación +18
2. Respuesta correcta → HeroLanding con fade
3. Respuesta incorrecta → shake + nuevo enigma + input limpio
4. CTA primario → link OnlyFans (+18)
5. CTA secundario → link página de monetización/propinas

## Implemented (2025-12)
- [x] ValidationGate con generación aleatoria de operaciones (+, -, ×)
- [x] Manejo de respuestas incorrectas (shake + regeneración) y vacías
- [x] HeroLanding con imagen fullscreen, título luxe, dos CTAs pill-shaped
- [x] Placeholders `#onlyfans` y `#tips` en `HeroLanding.js` (líneas 4-5) — reemplazar cuando el usuario envíe las URLs reales
- [x] Diseño mobile-first (verificado 390×844)
- [x] Testing E2E: 100% pass, 0 console errors
- [x] **Analytics interno** (2025-12): POST /api/events, GET /api/stats (token protegido), dashboard `/stats?token=...` con métricas de vistas, validaciones, clics OnlyFans/Propinas y tasas de conversión. Testing: 13/13 backend + 11/11 frontend pass.

## Backlog (P0/P1/P2)
- **P0**: Reemplazar `ONLYFANS_URL` y `MONETIZATION_URL` con las URLs reales cuando el usuario las envíe (`HeroLanding.js` líneas 4-5)
- **P1**: Reemplazar imagen hero placeholder con foto real de la modelo cuando la envíe
- **P1**: Agregar tracking/analytics de clics en CTAs (para medir conversión)
- **P2**: A/B testing del copy del CTA principal ("Desbloquear contenido" vs. "Ver contenido exclusivo")
- **P2**: Añadir preview/carrusel de contenido difuminado como teaser antes del CTA
- **P2**: Integrar Linktree-style múltiples plataformas (Fanvue, Fansly, Instagram, TikTok)
- **P2**: Modo "cookie de recuerdo" para no volver a mostrar el age-gate en la misma sesión

## Next tasks
1. Recibir URLs reales del usuario
2. Recibir foto real de la modelo
3. Considerar añadir analytics
