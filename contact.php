<?php
/**
 * Formulaire de contact — Maître Paul Van de Vondel
 * Envoie la demande par email au cabinet. Réalisé par Impulsa Digital.
 */

// ===================== CONFIGURATION =====================
$TO       = 'pvandevondel.avocat@outlook.fr';           // destinataire
$FROM     = 'noreply@paulvandevondel-avocat.fr';        // expéditeur technique uniquement (Paul reçoit tout sur $TO ; « Répondre » écrit au client)
$SITE     = 'paulvandevondel-avocat.fr';
// =========================================================

$PAGES = ['fr' => 'contact.html', 'en' => 'en-contact.html', 'es' => 'es-contact.html'];
$OK    = ['fr' => 'merci', 'en' => 'thanks', 'es' => 'gracias'];

$lang = (isset($_POST['lang']) && is_string($_POST['lang']) && isset($PAGES[$_POST['lang']])) ? $_POST['lang'] : 'fr';
$page = $PAGES[$lang];

function back($page, $param) {
    header('Location: /' . $page . '?' . $param . '=1#formulaire', true, 303);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    back($page, 'erreur');
}

// Anti-spam : champ caché rempli par les robots + envoi trop rapide (< 3 s)
if (!empty($_POST['bot-field'])) {
    back($page, $OK[$lang]); // on fait semblant que tout va bien
}
$t = isset($_POST['t']) ? (int) $_POST['t'] : 0;
if ($t > 0 && (time() * 1000 - $t) < 3000) {
    back($page, $OK[$lang]);
}

function field($k, $max) {
    $v = (isset($_POST[$k]) && is_string($_POST[$k])) ? trim($_POST[$k]) : '';
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    return mb_substr($v, 0, $max, 'UTF-8');
}
function oneline($v) {
    return trim(preg_replace('/[\r\n\t]+/', ' ', $v));
}

$nom      = oneline(field('nom', 120));
$email    = oneline(field('email', 160));
$tel      = oneline(field('telephone', 40));
$matiere  = oneline(field('matiere', 80));
$message  = field('message', 5000);

if ($nom === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    back($page, 'erreur');
}

$langue = ['fr' => 'Français', 'en' => 'English', 'es' => 'Español'][$lang];
$subject = 'Nouvelle demande de contact — ' . $nom . ($matiere !== '' ? ' (' . $matiere . ')' : '');

$body  = "Nouvelle demande reçue depuis le site $SITE\n";
$body .= str_repeat('-', 50) . "\n\n";
$body .= "Nom        : $nom\n";
$body .= "Email      : $email\n";
$body .= "Téléphone  : " . ($tel !== '' ? $tel : '—') . "\n";
$body .= "Matière    : " . ($matiere !== '' ? $matiere : '—') . "\n";
$body .= "Langue     : $langue\n";
$body .= "Date       : " . date('d/m/Y H:i') . "\n\n";
$body .= "Message :\n$message\n\n";
$body .= str_repeat('-', 50) . "\n";
$body .= "Répondez directement à cet email pour écrire à $nom.\n";

$headers  = 'From: =?UTF-8?B?' . base64_encode('Site ' . $SITE) . "?= <$FROM>\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit\r\n";
$headers .= "X-Mailer: PHP\r\n";

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail($TO, $encodedSubject, $body, $headers, '-f' . $FROM);

back($page, $sent ? $OK[$lang] : 'erreur');
