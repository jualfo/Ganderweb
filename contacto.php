<?php
/**
 * Formulario de contacto de gandercorp.com
 * Envía la solicitud por correo y vuelve a la página con ?enviado=1 o ?error=1.
 *
 * En producción conviene enviar por SMTP autenticado (PHPMailer) en vez de mail(),
 * para que los mensajes no caigan en spam. En XAMPP, mail() no envía nada a menos
 * que configure sendmail; el formulario redirigirá con ?error=1.
 */

declare(strict_types=1);

const DESTINO   = 'info@gandercorp.com';
const REMITENTE = 'no-responder@gandercorp.com'; // debe ser una dirección del dominio

function volver(string $estado): never
{
    $base = strtok($_SERVER['HTTP_REFERER'] ?? '', '?#') ?: './';
    // Solo se permite volver a este mismo sitio
    $host = parse_url($base, PHP_URL_HOST);
    if ($host !== null && $host !== ($_SERVER['HTTP_HOST'] ?? '')) {
        $base = './';
    }
    header('Location: ' . $base . '?' . $estado . '#contacto', true, 303);
    exit;
}

function campo(string $nombre, int $max): string
{
    $v = trim((string)($_POST[$nombre] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    volver('error=metodo');
}

// Trampa para robots: un humano deja este campo vacío
if (campo('empresa', 100) !== '') {
    volver('enviado=1');
}

$nombre      = campo('nombre', 120);
$telefono    = campo('telefono', 30);
$correo      = campo('correo', 160);
$residencial = campo('residencial', 160);
$servicio    = campo('servicio', 80);
$mensaje     = campo('mensaje', 3000);

$servicios = [
    'Administración de condominio', 'Mantenimiento general', 'Áreas sociales y piscinas',
    'Fumigación', 'Seguridad e iluminación exterior', 'Plomería', 'Jardinería',
    'Pozos sépticos', 'Cámaras de seguridad', 'Otro',
];
if (!in_array($servicio, $servicios, true)) {
    $servicio = 'Otro';
}

if ($nombre === '' || $telefono === '' || $mensaje === '') {
    volver('error=campos');
}
if ($correo !== '' && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    $correo = '';
}
// Sin saltos de línea en cabeceras
$nombreCabecera = preg_replace('/[\r\n]+/', ' ', $nombre);

$cuerpo = "Nueva solicitud desde gandercorp.com\n\n"
    . "Nombre: {$nombre}\n"
    . "Teléfono: {$telefono}\n"
    . 'Correo: ' . ($correo ?: '—') . "\n"
    . 'Residencial: ' . ($residencial ?: '—') . "\n"
    . "Servicio: {$servicio}\n\n"
    . "Mensaje:\n{$mensaje}\n";

$cabeceras = [
    'From' => 'Web Gander <' . REMITENTE . '>',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'X-Mailer' => 'gandercorp.com',
];
if ($correo !== '') {
    $cabeceras['Reply-To'] = $correo;
}

$asunto = '=?UTF-8?B?' . base64_encode("Cotización: {$servicio} — {$nombreCabecera}") . '?=';

$ok = @mail(DESTINO, $asunto, $cuerpo, $cabeceras);

volver($ok ? 'enviado=1' : 'error=envio');
