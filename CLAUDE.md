# Contexto: portafolio personal de Juan

Actualiza este archivo cuando se cierre una decisión pendiente.

## Quién soy
Software Engineer con enfoque backend. Stack principal: Python y Node.js en backend; React, Vue y TypeScript en frontend; PostgreSQL; Docker y AWS (S3, SQS). Sin experiencia en Azure: no mencionarlo. Más de 4 años como Full Stack Developer (backend-focused) en Unitti (2021–2026, remoto). Inglés C1. Basado en Colombia (UTC−5). Abierto a cualquier rol remoto.

## Qué estamos construyendo
Un portafolio personal en inglés y español (ADR 0005), estático y rápido. Esquema híbrido (ADR 0002 y 0004): el frontend se publica en GitHub Pages y la API corre en un laptop ASUS X200MA en mi casa, usado como homelab: Celeron N2830 (x86_64), 2 GB de RAM, HDD de 500 GB, Ubuntu. La infraestructura del propio sitio es un caso de estudio central: la página About explica las decisiones de arquitectura con sus pros y contras.

## Arquitectura decidida
- Frontend con Next.js (App Router), React, TypeScript, Tailwind CSS y Motion (ADR 0003, reemplaza al 0001), exportado como sitio estático (`output: 'export'`, `trailingSlash: true`) con metadatos Open Graph por página. Nada de funciones de servidor de Next.js (route handlers, middleware, optimización de imágenes): el export estático no las soporta. Si algún día hacen falta, se migra a Vercel (ADR 0003).
- SEO: `frontend/lib/og-image.tsx` dibuja en el build la imagen de vista previa de cada idioma (1200×630, con la paleta, las fuentes y la foto), servida por `app/og.png` y `app/og-es.png`; todas las páginas la referencian (`lib/metadata.ts`, `summary_large_image`). `app/sitemap.ts` (ambos idiomas, con alternates) y `app/robots.ts` generan `sitemap.xml` y `robots.txt`. Datos estructurados JSON-LD (schema.org) en `frontend/lib/structured-data.tsx`: todas las páginas llevan `WebSite` y `Person` (enlazados por `@id`, `knowsAbout` sale de `content/stack.json`, `sameAs` solo LinkedIn); el home de cada idioma suma un `ProfilePage` con el `Person` como entidad principal. Sin email ni teléfono en el JSON-LD.
- Idiomas (ADR 0005): inglés en la raíz (`/about/`) y español en `/es/` (`/es/about/`) con los mismos slugs. Un root layout por idioma (`app/(en)`, `app/(es)`) para servir el `<html lang>` correcto; las páginas son componentes compartidos en `frontend/components/pages/` que reciben `lang`. Textos de interfaz en `frontend/lib/i18n.ts` (un test falla si falta la traducción); contenido en español junto al inglés como `*.es.md` y `*.es.json`. `hreflang`, `og:locale` e imagen de vista previa por idioma (`/og.png`, `/og-es.png`). El 404 es `app/global-not-found.tsx` (bilingüe, flag experimental `globalNotFound`). El selector EN/ES recuerda la elección en `localStorage`; sin elección, a quien tiene el navegador en el otro idioma se le ofrece en un aviso flotante (no desplaza la página), nunca se le redirige. Todo cambio de contenido se escribe en los dos idiomas.
- Contenido en `frontend/content/` (proyectos en Markdown con frontmatter validado con Zod, experiencia en JSON), leído en el build. No hay tabla `projects` ni `GET /api/projects`.
- API FastAPI en `api/` (Python 3.13, un solo worker, sin ORM) con `GET /api/health` (uptime, carga, RAM y tiempo de la consulta a SQLite, sin datos sensibles; el hero lo muestra a cada visitante) y `POST /api/contact`. Detalles en `api/README.md`.
- SQLite dedicado al portafolio, solo para mensajes de contacto. Directorio montado en Docker (modo WAL), migraciones SQL numeradas con `PRAGMA user_version`, `busy_timeout`, backups con `VACUUM INTO`.
- Frontend en GitHub Pages (ADR 0002): el repo se renombra a `JJDuqueS.github.io` para servir en la raíz (`https://jjduques.github.io`), sin `base`. Con dominio propio: `CNAME` en `frontend/public/` y cambiar `SITE_URL` en `frontend/lib/site.ts`.
- Enlaces internos siempre absolutos desde la raíz (`/about`); funcionan porque no hay `base`.
- API en el laptop expuesta con Tailscale Funnel (ADR 0004) en `https://<máquina>.<tailnet>.ts.net`: Tailscale corre en el host, Funnel termina HTTPS y reenvía a `127.0.0.1:8080`, donde Docker publica la API. Sin Caddy y sin Cloudflare Tunnel mientras no haya dominio. No se abren puertos en el router. CORS solo para el origen del sitio.
- CI/CD: GitHub Actions ejecuta lint, tests y build; solo si pasan, el job `deploy` publica `frontend/out` en GitHub Pages (solo desde `main`). Para la API: ruff y pytest en cada push; desde `main`, imagen `linux/amd64` en `ghcr.io/jjduques/portfolio-api` que el laptop descarga (`deploy/update.sh`). Nunca se compila en el servidor.
- Docker Compose en `deploy/` para el laptop; guía de instalación paso a paso en `deploy/README.md`.
- `README.md` en la raíz, en inglés, para quien abra el repositorio: arquitectura (diagrama Mermaid), stack, lo destacable, ADRs y cómo correrlo.
- Monitor de disponibilidad externo.
- Lighthouse (móvil, build servido con gzip como GitHub Pages, nov 2026): rendimiento 92–95, accesibilidad, buenas prácticas y SEO 100, CLS 0. El LCP restante (~3 s simulado) es el repintado al llegar la fuente de títulos (129 KB); bajarlo exigiría `font-display: optional` o perder el tamaño óptico.

## Páginas
- Home: hero "flujo en vivo" (`frontend/components/live-flow.tsx`): el navegador del visitante se bifurca hacia GitHub Pages (la página, medida con la Navigation Timing API) y hacia la API del laptop, que llega a SQLite. La API se consulta en vivo con `GET /api/health` (`lib/api-health.ts`): latencia desde el navegador, uptime, carga y RAM del laptop, y `database_ms`. Si no responde, el diagrama lo dice con honestidad ("sin conexión") y el resto del sitio sigue funcionando. Luego experiencia, stack, trabajo seleccionado y contacto. Los miembros del tailnet (como el PC de Juan) ven el aviso de Chrome de "red local" al cargar; los visitantes no.
- Projects: listado y una página por caso de estudio (`/projects/<slug>/`) con problema, solución, stack, mi rol y resultado. Proyectos: Sunward (app React Native/Expo de posición del sol con sensores) y el propio portafolio; por ahora solo estos dos. Sin enlaces a repositorios por ahora.
- About: la infraestructura del sitio, sus decisiones y trade-offs, alimentada por los ADRs del repositorio.

## Estilo visual
Tema oscuro con la paleta del banner de LinkedIn: fondo `#030B0A` y un solo acento, el verde `#00E68C` (tokens en `frontend/app/globals.css`). Más enganche visual que la versión editorial: el diagrama animado del hero es el momento memorable, y el resto acompaña sin competir con él. Un solo momento de animación orquestado al cargar; el resto del movimiento responde a acciones del visitante. Respetar `prefers-reduced-motion`. Tipografías Bricolage Grotesque (títulos, con ejes de ancho y tamaño óptico) e Instrument Sans (texto), archivos de Fontsource cargados con `next/font/local` (`frontend/lib/fonts.ts`): se precargan y tienen respaldo con métricas ajustadas, así el texto no salta (CLS 0). Iconos del stack de Simple Icons, monocromáticos, como archivos SVG estáticos en `frontend/public/icons` generados con `npm run icons` (sin JavaScript); lo que no tiene marca (AWS, SQL Server, REST APIs) va solo como texto. Favicon: monograma de dos J superpuestas (`frontend/app/icon.svg`).

## Contacto en Home
LinkedIn (se abre en una pestaña nueva), formulario de contacto y CV Backend en inglés (PDF en `frontend/public/cv/juan-duque-backend-cv.pdf`, publicado sin teléfono; el enlace solo aparece si el archivo existe). Foto en `frontend/public/portrait.jpg` (cuadrada; la actual es de 400 px, la del fondo de bambú; con una de ≥ 700 px se vería nítida en pantallas retina, porque el hero la muestra hasta 336 px); el hero la muestra solo si existe.

El título del sitio manda: Juan actualiza LinkedIn para que diga lo mismo.

Nombre: el hero muestra el nombre completo, "Juan José Duque S."; en el resto del sitio (encabezado, títulos, Open Graph, `alt`) va "Juan Duque", que es su preferencia.

## Experiencia
Vive en `frontend/content/experience.json` y sale del CV Backend. No inventar empresas, cargos ni fechas: si el CV no lo dice, no va.

## Formulario de contacto
- El botón "Email me" del hero abre el formulario en un diálogo; también está en la sección Contact (`frontend/components/contact-form.tsx`).
- Envía `POST` JSON a `${NEXT_PUBLIC_API_URL}/api/contact`. CI toma la URL de la variable de repositorio `API_URL` (por ejemplo `https://<máquina>.<tailnet>.ts.net`, sin `/` final). Mientras esté vacía, el formulario se ve pero está deshabilitado y ofrece el correo. El build falla si `API_URL` no es un origen HTTPS público sin ruta (`frontend/lib/api-url.ts`); con `next dev` acepta `http://127.0.0.1`.
- Contrato que debe cumplir la API: cuerpo `{ name, email, message, website }`. `website` es el honeypot: si viene con algo, responder 2xx y descartar. Límites: name ≤ 100, email ≤ 254, message 10–5000. Respuestas: 2xx enviado, 422 datos inválidos, 429 rate limit, 5xx error. CORS para `https://jjduques.github.io`.
- En la API: validación con Pydantic, rate limiting en memoria (por IP si llega `X-Forwarded-For`, si no un límite compartido), guardar primero y notificar después vía webhook de n8n con reintentos, errores sin detalles internos, retención de 180 días.

## Fuera de alcance del MVP
Demos en vivo, selector de tema claro/oscuro, analítica, panel de edición, SSR y bases de datos servidor.

## Decisiones pendientes
- Dominio: nombre y extensión (`.dev` o `.com`), con DNS en Cloudflare. No bloquea el MVP: el sitio funciona en `jjduques.github.io` y la API en `ts.net`. Con dominio, la API pasa a Cloudflare Tunnel (ADR 0004).
- Servicios que corren hoy en el servidor.

## Independencia del proyecto
El portafolio es independiente de cualquier otro servicio que corra en el mismo laptop.
- El portafolio trae lo suyo: instalación, Compose, secretos, backups y restauración.
- Al dimensionar, cuenta la RAM que ya usan los demás servicios del laptop y el daemon de Docker, que el presupuesto de 150–200 MB no incluye.
- La API pública no debe alcanzar los demás servicios del laptop ni la LAN. Única excepción (ADR 0004): llama al webhook de n8n en el mismo laptop, con un secreto compartido.
- Los detalles privados del servidor van en `CLAUDE.local.md`, fuera de git.

## Cómo quiero trabajar
- Responde en español; el contenido del sitio va en inglés.
- Prioriza soluciones ligeras que quepan en 2 GB de RAM.
- Documenta cada decisión importante como ADR en `docs/adr/`.
- Si una propuesta contradice una decisión tomada, dilo explícitamente antes de cambiarla.
