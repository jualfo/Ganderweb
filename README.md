# Gander Corporación — sitio web v1

Sitio estático de una página para **Gander Corporación SRL** (administración y mantenimiento de condominios, Santo Domingo Norte).
HTML + CSS + JS sin compilación: funciona en XAMPP (`http://localhost/Gander/`) y en cualquier hosting con Apache y PHP.

## Estructura

```
index.html              Página principal (todo el contenido está en el HTML: SEO)
404.html                Página de error
contacto.php            Recibe el formulario y lo envía a info@gandercorp.com
robots.txt, sitemap.xml, site.webmanifest, .htaccess
favicon.ico, favicon.svg, apple-touch-icon.png
assets/brand/           Logo en SVG (reconstruido en vectores)
  gander-logo.svg         Horizontal, a color
  gander-logo-blanco.svg  Horizontal, para fondos oscuros
  gander-simbolo*.svg     Solo el símbolo (color, blanco, una tinta)
  icon-192.png, icon-512.png
assets/img/og-gander.png      Imagen para redes (1200×630)
assets/img/edificio-ascensor.svg  Versión estática de la figura del hero
assets/css/styles.css
assets/js/main.js, assets/js/spotlight-card.js
```

## Logo

El original solo existía como foto de perfil de Facebook (512 px, recortada y sin logotipo).
El símbolo se rehízo midiendo la imagen: tres rombos (gris `#CDCDCD`, azul `#21AADB`, marino `#013180`) y el chevrón negro `#0A0A0A`.
El texto «GANDER / CORPORACIÓN» se convirtió a trazos con la fuente Figtree, así que el SVG no depende de fuentes instaladas.
**Confirmar con el cliente** si tiene un logotipo con texto oficial; si lo tiene, sustituir el texto.

## Las cuatro herramientas del video

| Herramienta | Uso en el sitio |
| --- | --- |
| **Astryx** (Meta) | Tema `@astryxdesign/theme-neutral@0.7.18`: tokens de color, tipografía Figtree, radios, duraciones, en sus capas CSS. El tema Gander lo extiende en la capa `gander`. Los componentes React de Astryx necesitan React 19 y compilación, así que los botones y el formulario siguen su anatomía con HTML. |
| **Hairline** | Figuras animadas en el hero (`elevator`) y en Nosotros (`lockers`), del paquete. Y seis figuras propias de Gander en `assets/js/figuras-gander.js`, dibujadas con el motor de `hairline-create` (kernel.js, cargado desde jsDelivr fijado a una versión) y sus diez reglas: `condominios`, `llave`, `piscina`, `fumigacion`, `acceso` y `junta`. Todas se animan solas y responden al puntero. |
| **React Bits** | `SpotlightCard` en las tarjetas de servicios (código original portado a JS sin React) y el efecto de BlurText en el título del hero, palabra por palabra. |
| **Unslop** | Revisión final con sus reglas: sin degradados ni brillos, un solo acento (marino), pesos 400/500, títulos que dicen qué hace la empresa, sin cifras ni testimonios inventados, rejilla de 4 px. Detalle de firma: el rombo del logo como viñeta. |

## Probar en local

Copie la carpeta a `htdocs/Gander` y abra `http://localhost/Gander/`.
El formulario en XAMPP redirige con `?error=envio` porque `mail()` no tiene servidor de correo configurado; es lo esperado.

## Antes de publicar

1. En `.htaccess`, activar la redirección a HTTPS y el HSTS.
2. En `contacto.php`, confirmar el correo de destino y, mejor, enviar por SMTP (PHPMailer) con una cuenta del dominio.
3. Dar de alta el sitio en Google Search Console y enviar `sitemap.xml`.
4. Crear o reclamar el perfil de Google Business con el mismo nombre, dirección y teléfono que la web.

## Datos por confirmar con el cliente

Tomados de fuentes públicas (Facebook, Waze, Páginas Amarillas):
- Dirección: Av. Jacobo Majluta, Local 24, Plaza Comercial Las Bienaventuranzas, Ciudad Modelo, Santo Domingo Norte.
- Teléfono 809-373-5672, WhatsApp 809-405-9022, correo info@gandercorp.com, horario L–V 9:00–18:00 y sábado 9:00–13:00.

Redactados para esta versión y **pendientes de validar**:
- La lista de tareas dentro de «Administración de condominios» y «Mantenimiento general».
- Los cuatro pasos de «Cómo trabajamos».
- Zona de servicio («Gran Santo Domingo») y si se puede contratar solo mantenimiento.
- Las descripciones de Plomería, Jardinería, Pozos sépticos y Cámaras de seguridad.

## Figuras propias (assets/js/figuras-gander.js)

| Figura | Sección | Qué hace con el puntero |
| --- | --- | --- |
| `condominios` | Administración | La torre bajo el puntero sube por encima de todas; las vecinas bajan escalonadas |
| `llave` | Mantenimiento | La llave gira hacia el puntero; la tuerca baja por el tornillo |
| `piscina` | Áreas sociales y piscinas | Ondas en el agua donde pasa el puntero |
| `fumigacion` | Fumigación | La lanza apunta al puntero; la niebla elimina las plagas |
| `acceso` | Seguridad | El carro avanza; la barrera se levanta y lo deja pasar |
| `plomeria` | Plomería | El nivel del agua en el tinaco sigue la altura del puntero |
| `jardineria` | Jardinería | La planta bajo el puntero crece; las vecinas se inclinan un poco |
| `septico` | Pozos sépticos | La tapa del registro bajo el puntero se levanta para la limpieza |
| `camaras` | Cámaras de seguridad | La cámara gira en su poste para vigilar donde está el puntero |
| `junta` | Cómo trabajamos | Quien toca el puntero se levanta y presenta gráficas en el proyector |

Para usar una en otra parte: `<div class="hl hl--light" data-custom="piscina"></div>` (o `hl--dark` sobre fondo marino).
