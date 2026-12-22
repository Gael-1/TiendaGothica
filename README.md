# Outcast · Tienda streetwear

Next.js + React + Tailwind. Catálogo real administrable, carrito persistente, cuentas de cliente y pedidos por WhatsApp a **+52 81 2340 8200**.

## Desarrollo

Requiere **Node.js 24 LTS** (SQLite integrado).

```bash
npm ci
cp .env.example .env.local
# Edita ADMIN_PASSWORD con una contraseña única de al menos 12 caracteres.
npm run dev
```

En Windows PowerShell: `Copy-Item .env.example .env.local`.

1. Entra a `/admin` con ADMIN_PASSWORD. No hay credenciales predeterminadas.
2. Agrega productos, precio y existencias por talla. Las fotos se colocan en `public` y se referencian como `/playera.jpg`. No se publican productos ficticios.
3. El cliente selecciona talla, arma su carrito y prepara la solicitud. El servidor valida precios y stock y guarda el pedido pendiente.
4. El cliente pulsa **Abrir WhatsApp y enviar**, y después envía el mensaje en WhatsApp. Abrir el enlace no envía mensajes automáticamente.
5. Admin confirma el pedido tras hablar con el cliente: se descuenta stock en una transacción. Cancelar un confirmado devuelve existencias. Puede marcar enviado y completado.
6. `/cuenta` permite registro e inicio de sesión. Los clientes ven solo pedidos realizados con su sesión. También se permite compra sin cuenta.

La solicitud no reserva existencias ni acredita pago. Reabrir una solicitud idéntica dentro de 5 minutos reutiliza el folio. Envío por cotizar; total guardado corresponde a productos. No se recopilan tarjetas.

## Verificación

```bash
npm run lint
npm run build
npm test
```

## Producción

Usa HTTPS, Node.js 24 y **un servidor con disco persistente**. Configura DATABASE_PATH, respalda el archivo SQLite usando un mecanismo de backup consistente y protege sus permisos. Ejecuta `npm run build` y `npm start`. No desplegar esta versión con base SQLite local en funciones efímeras de Vercel/Netlify ni múltiples instancias independientes. Para ese entorno se debe migrar a PostgreSQL u otra base compartida.

Sesiones HttpOnly de 24 horas, contraseñas cliente con scrypt, permisos verificados en servidor, control de origen y límites de intentos de acceso. Cambio y recuperación de contraseña disponibles (ver abajo). Verificación de correo y protección avanzada contra abuso quedan pendientes antes de un lanzamiento amplio.

Antes de lanzar: definir nombre definitivo (Outcast proviene del código original), fotografías y productos, puntos de entrega, costos/zonas de envío, políticas de cambios y aviso de privacidad con los datos del negocio. El texto de la marca es provisional.

El pago con tarjeta se deja pendiente. Debe integrarse con un checkout de proveedor, credenciales del comercio, webhooks verificados y confirmación de pago en servidor. Nunca guardar número de tarjeta ni CVV en esta aplicación.

## Avance: catálogo y detalle de prendas

- Filtros por categoría y talla disponible, búsqueda por nombre/descripción, solo disponibles y orden por precio.
- Página `/productos/[id]` con descripción, imagen, selección de talla/cantidad, consulta de medidas por WhatsApp y metadatos del producto.
- Las prendas ocultas no tienen página pública. La página de detalle consulta el producto actual en servidor.
- La selección avisa al alcanzar existencias en la bolsa. El servidor sigue validando stock al preparar/confirmar el pedido.
- Recursos: se reutilizan Next.js, React, Tailwind y SQLite. Sin dependencias nuevas. No se inventaron medidas ni fotografías.

Pendientes de esa etapa: ver la sección «Diseño gótico, cuentas y seguridad».

## Acceso unificado

`/login` ofrece acceso de cliente, registro y acceso de administrador. La navegación muestra Iniciar sesión, Mi cuenta o Administración según la sesión. Al comprar, `/login?next=/carrito` vuelve a la bolsa después del acceso de cliente sin perder las prendas. Se conserva la compra como invitado. El administrador usa ADMIN_PASSWORD, no una cuenta cliente; los permisos continúan verificándose en servidor. No hay nuevas dependencias.

## Fotografías desde administración

El panel abre el selector de archivos del equipo y muestra una vista previa. Al guardar, `/api/images` valida sesión de administrador y formatos JPG/PNG/WebP de hasta 5 MB; Sharp decodifica y convierte a WebP, elimina metadatos y limita dimensiones a 1600 × 2000. Las imágenes se guardan en la misma base SQLite persistente y se sirven por `/api/images/[id]`. Respaldar SQLite incluye las fotografías. Las fotos anteriores se conservan cuando no se selecciona un archivo nuevo; al reemplazar, el archivo anterior permanece guardado. El logo original `public/Logo.png` vuelve a mostrarse en la navegación.

## Diseño gótico, cuentas y seguridad

**Diseño minimalista.** Paleta negro carbón, hueso y un solo acento carmesí; títulos en Cormorant Garamond y texto en Inter (servidas desde el propio sitio con `@fontsource`, sin llamadas a Google). Catálogo en cuadrícula limpia (4 columnas en escritorio, 2 en móvil) con tallas disponibles y marca de «Agotado»; la selección de talla y cantidad vive en la página de cada prenda.

**Usabilidad.** Enlace «Saltar al contenido», foco visible en teclado, contraste AA, botones de al menos 44 px, enlace activo marcado en la navegación, menú móvil que se cierra con Escape o al cambiar de página, filtros plegables en móvil, migas de pan, selector de cantidad −/+, miniaturas y total por línea en la bolsa, confirmación antes de vaciarla, estados de carga y respeto a `prefers-reduced-motion`. Los pedidos se cancelan con confirmación y las acciones del panel usan verbos claros.

**Cuentas.**
- `/cuenta` → «Cambiar contraseña»: pide la actual y cierra las demás sesiones.
- `/recuperar`: el cliente pide un código por WhatsApp. En `/admin` → «Código de recuperación para un cliente» se genera un código de 8 caracteres, de un solo uso y válido 30 minutos (se guarda solo su hash). Al usarlo se cierran todas las sesiones de esa cuenta. No requiere servicio de correo.

**Políticas.** `/politicas/envios`, `/politicas/cambios` y `/privacidad` son plantillas: los datos marcados como **[Completar: …]** se resaltan en rojo y deben llenarse antes de publicar. El aviso de privacidad sigue la estructura de la LFPDPPP (DOF 20-03-2025); conviene que lo revise un especialista.

**Seguridad.** Cabeceras en todas las páginas: Content-Security-Policy (solo recursos propios, `frame-ancestors 'none'`), `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` y HSTS en producción; sin `X-Powered-By`; `noindex` en admin/cuenta/login/bolsa. La comparación de la contraseña de administrador ya no revela su longitud y el inicio de sesión de clientes no delata por tiempo si un correo existe. Límite de 10 intentos por 15 minutos en acceso, cambio y recuperación de contraseña.

## Publicar

Con Docker (recomendado, incluye Node 24):

```bash
docker build -t outcast .
docker run -d --name outcast -p 3000:3000 \
  -e ADMIN_PASSWORD='tu-contraseña-larga' \
  -v outcast-data:/data outcast
```

La base (pedidos, cuentas y fotos) vive en el volumen `/data`. Coloca el contenedor detrás de un proxy con HTTPS (Caddy, Nginx o el del proveedor) y usa una sola instancia. Sirve en un VPS o en servicios con disco persistente (Railway, Render o Fly.io con volumen).

Respaldo consistente de SQLite:

```bash
npm run backup                       # crea backups/shop-AAAA-MM-DDTHH-MM.sqlite
docker exec outcast npm run backup -- /data/respaldo.sqlite
```

Antes de lanzar: completar las políticas, definir formas de pago y zonas de envío, y subir las fotos reales desde el panel.

## Más artículos y búsqueda

- **Lupa** en la barra superior: busca en toda la tienda y lleva a `/productos?q=…`. La búsqueda revisa nombre, descripción y categoría.
- **Categorías nuevas sin talla:** Figuras, Accesorios y Más artículos. En el panel, al elegir una de estas categorías el formulario pide solo «Piezas disponibles» en lugar de existencias por talla. Internamente se guardan como talla `Única`, que no se muestra al cliente ni en el mensaje de WhatsApp.
- **Catálogo:** botones rápidos Todo · Ropa · Figuras · Accesorios · Más; el filtro de talla solo aparece para ropa. También se puede enlazar directo a un tipo con `/productos?tipo=figuras`.
- Página propia en `/figuras`. Para agregar más categorías, edita `categories` y `groups` en `lib/catalog.js`.

## Formato marketplace y secciones (dic-2026)

La tienda pasó a un formato tipo marketplace (estilo Mercado Libre / Amazon), siempre con la marca **Outcast**:

- **Encabezado:** logo Outcast, buscador siempre visible con selector de departamento, acceso a la cuenta y bolsa con contador. Debajo, barra de departamentos: Todo · Ropa · Mujer · Niños · Coleccionables · Joyería · Accesorios · Más.
- **Inicio:** banner principal, mosaicos por departamento, franja de confianza (pagas hasta confirmar, entrega o envío, atención por WhatsApp) y filas de productos por sección. Las filas vacías se ocultan solas.
- **Catálogo:** filtros laterales (departamento, categoría con conteo, colección, talla y disponibilidad), orden por precio y tarjetas con precio grande, «¡Últimas N!» cuando quedan 3 o menos y tallas disponibles.
- **Temas por sección:** cada sección tiene su banner, color y tipografía de títulos: Ropa (negro y carmesí gótico), Mujer (rosa y serif elegante), Niños (azul y amarillo, letra redondeada Fredoka, esquinas suaves), Coleccionables (violeta), Joyería (negro y dorado). Los colores están en variables CSS `.theme-<sección>` de `app/globals.css`.
- **Secciones y tallas:** Mujer usa tallas XS–XXL; Niños usa tallas 2–16. Joyería, Figuras y Artículos de colección se venden por pieza.
- **Colección o franquicia:** campo opcional por artículo (Anime, Club Misterio, Marca original…) que aparece en la tarjeta, se puede buscar y funciona como filtro.
- Páginas: `/ropa`, `/mujer`, `/ninos`, `/coleccionables`, `/joyeria` y `/figuras`. Accesorios y Más se abren con `/productos?tipo=accesorios` y `/productos?tipo=otros`.
