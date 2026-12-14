<?php
/**
 * Holy Kids cPanel Mail Handler (Zero-dependency Gmail SMTP TLS/STARTTLS + mail() fallback)
 * Mirrors /api/send-email.js functionality when dist/ is deployed directly on cPanel Apache/PHP.
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With, Accept');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed. Only POST is supported.']);
    exit;
}

function loadEnvConfig() {
    $config = [];
    $configPhp = __DIR__ . '/config.php';
    if (is_file($configPhp)) {
        $loaded = include $configPhp;
        if (is_array($loaded)) {
            $config = array_merge($config, $loaded);
        }
    }

    $envPaths = [
        __DIR__ . '/.env',
        dirname(__DIR__) . '/.env',
        dirname(dirname(__DIR__)) . '/.env',
    ];
    foreach ($envPaths as $path) {
        if (!is_file($path) || !is_readable($path)) continue;
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (!$lines) continue;
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) continue;
            [$k, $v] = explode('=', $line, 2);
            $k = trim($k);
            $v = trim($v);
            if (strlen($v) >= 2 && (($v[0] === '"' && substr($v, -1) === '"') || ($v[0] === "'" && substr($v, -1) === "'"))) {
                $v = substr($v, 1, -1);
            }
            if (!isset($config[$k]) || $config[$k] === '') {
                $config[$k] = $v;
            }
        }
    }
    return $config;
}

function getConf($config, $key, $default = '') {
    $envVal = getenv($key);
    if ($envVal !== false && $envVal !== '') return $envVal;
    if (isset($_ENV[$key]) && $_ENV[$key] !== '') return $_ENV[$key];
    if (isset($config[$key]) && $config[$key] !== '') return $config[$key];
    return $default;
}

function getClientIp() {
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        return trim($parts[0]);
    }
    return $_SERVER['HTTP_X_REAL_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
}

function checkRateLimit($ip) {
    $tmpDir = sys_get_temp_dir();
    if (!$tmpDir || !is_writable($tmpDir)) return ['allowed' => true];
    $file = $tmpDir . DIRECTORY_SEPARATOR . 'holykids_rl_' . md5($ip) . '.json';
    $now = time();
    $window = 600;
    $maxReq = 5;
    $data = ['count' => 0, 'reset' => $now + $window];
    if (is_file($file)) {
        $raw = @file_get_contents($file);
        $parsed = $raw ? json_decode($raw, true) : null;
        if (is_array($parsed) && isset($parsed['reset']) && $parsed['reset'] > $now) {
            $data = $parsed;
        }
    }
    if ($data['count'] >= $maxReq) {
        return ['allowed' => false, 'retryAfterSec' => max(1, $data['reset'] - $now)];
    }
    $data['count'] += 1;
    @file_put_contents($file, json_encode($data), LOCK_EX);
    return ['allowed' => true];
}

function verifyRecaptcha($token, $secretKey) {
    if (!$secretKey || $secretKey === 'YOUR_RECAPTCHA_V3_SECRET_KEY_HERE') {
        return ['valid' => true];
    }
    if (!$token) {
        return ['valid' => false, 'reason' => 'reCAPTCHA token missing.'];
    }
    $postData = http_build_query(['secret' => $secretKey, 'response' => $token]);
    $raw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://www.google.com/recaptcha/api/siteverify');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $postData,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 8,
        ]);
        $raw = curl_exec($ch);
        curl_close($ch);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $postData,
                'timeout' => 8,
            ]
        ]);
        $raw = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
    }
    if (!$raw) return ['valid' => true];
    $json = json_decode($raw, true);
    if (!empty($json['success']) && isset($json['score']) && floatval($json['score']) >= 0.5) {
        return ['valid' => true];
    }
    return ['valid' => false, 'reason' => 'reCAPTCHA score too low or failed verification.'];
}

function smtpRead($sock) {
    $resp = '';
    while (($line = fgets($sock, 1024)) !== false) {
        $resp .= $line;
        if (isset($line[3]) && $line[3] === ' ') break;
    }
    return $resp;
}

function smtpCmd($sock, $cmd, $expectedCode) {
    fwrite($sock, $cmd . "\r\n");
    $resp = smtpRead($sock);
    $code = substr($resp, 0, 3);
    if ($code !== (string)$expectedCode) {
        throw new Exception("SMTP error on command [$cmd]: $resp");
    }
    return $resp;
}

function buildMimeMessage($fromName, $fromEmail, $toEmail, $replyTo, $subject, $htmlBody) {
    $hostDomain = preg_replace('/[^a-zA-Z0-9.-]/', '', $_SERVER['HTTP_HOST'] ?? 'theholykids.com') ?: 'theholykids.com';
    $safeFromName = str_replace(["\r", "\n", '"'], '', $fromName);
    $safeSubject = '=?UTF-8?B?' . base64_encode(str_replace(["\r", "\n"], '', $subject)) . '?=';
    $headers = [
        'Date: ' . date('r'),
        'Message-ID: <' . bin2hex(random_bytes(8)) . '.' . time() . '@' . $hostDomain . '>',
        "From: \"$safeFromName\" <$fromEmail>",
        "To: <$toEmail>",
        "Reply-To: <$replyTo>",
        "Subject: $safeSubject",
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    $body = chunk_split(base64_encode($htmlBody));
    return implode("\r\n", $headers) . "\r\n\r\n" . $body;
}

function sendViaSmtp($host, $port, $secure, $user, $pass, $fromName, $fromEmail, $messages) {
    $resolvedIp = gethostbyname($host);
    $connectHost = ($resolvedIp && filter_var($resolvedIp, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) ? $resolvedIp : $host;
    $target = ($secure ? 'ssl://' : 'tcp://') . $connectHost . ':' . $port;
    $ctx = stream_context_create([
        'ssl' => [
            'peer_name' => $host,
            'verify_peer' => false,
            'verify_peer_name' => false,
            'allow_self_signed' => true,
        ]
    ]);
    $errno = 0;
    $errstr = '';
    $sock = @stream_socket_client($target, $errno, $errstr, 10, STREAM_CLIENT_CONNECT, $ctx);
    if (!$sock) {
        throw new Exception("Could not connect to $target ($errno: $errstr)");
    }
    stream_set_timeout($sock, 20);

    try {
        $greeting = smtpRead($sock);
        if (substr($greeting, 0, 3) !== '220') {
            throw new Exception("Invalid SMTP greeting: $greeting");
        }
        $ehloHost = preg_replace('/[^a-zA-Z0-9.-]/', '', $_SERVER['HTTP_HOST'] ?? 'localhost') ?: 'localhost';
        smtpCmd($sock, "EHLO $ehloHost", 250);

        if (!$secure && (int)$port === 587) {
            smtpCmd($sock, 'STARTTLS', 220);
            $cryptoMethod = defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')
                ? (STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)
                : STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            $cryptoOk = @stream_socket_enable_crypto($sock, true, $cryptoMethod);
            if (!$cryptoOk) {
                throw new Exception('STARTTLS negotiation failed.');
            }
            smtpCmd($sock, "EHLO $ehloHost", 250);
        }

        smtpCmd($sock, 'AUTH LOGIN', 334);
        smtpCmd($sock, base64_encode($user), 334);
        smtpCmd($sock, base64_encode($pass), 235);

        $results = [];
        foreach ($messages as $idx => $msg) {
            if ($idx > 0) {
                smtpCmd($sock, 'RSET', 250);
            }
            smtpCmd($sock, "MAIL FROM:<$fromEmail>", 250);
            smtpCmd($sock, 'RCPT TO:<' . $msg['to'] . '>', 250);
            smtpCmd($sock, 'DATA', 354);
            $mime = buildMimeMessage($fromName, $fromEmail, $msg['to'], $msg['replyTo'], $msg['subject'], $msg['html']);
            $mime = preg_replace("/^\./m", "..", $mime);
            fwrite($sock, $mime . "\r\n.\r\n");
            $dataResp = smtpRead($sock);
            if (substr($dataResp, 0, 3) !== '250') {
                if ($idx === 0) {
                    throw new Exception("SMTP DATA failed: $dataResp");
                }
                $results[$idx] = false;
            } else {
                $results[$idx] = true;
            }
        }
        @fwrite($sock, "QUIT\r\n");
        return $results;
    } finally {
        @fclose($sock);
    }
}

$rawBody = file_get_contents('php://input');
$data = json_decode($rawBody, true);
if (!is_array($data)) {
    $data = $_POST;
}

$name = trim((string)($data['name'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$message = (string)($data['message'] ?? '');
$phone = trim((string)($data['phone'] ?? ''));
$organization = trim((string)($data['organization'] ?? $data['schoolName'] ?? ''));
$topic = trim((string)($data['topic'] ?? 'General Inquiry'));
$hp = trim((string)($data['_hp'] ?? ''));
$recaptchaToken = trim((string)($data['recaptchaToken'] ?? ''));

$clientIp = getClientIp();

if ($hp !== '') {
    echo json_encode(['success' => true, 'message' => 'Inquiry successfully delivered to Admin!']);
    exit;
}

$rate = checkRateLimit($clientIp);
if (!$rate['allowed']) {
    http_response_code(429);
    echo json_encode([
        'success' => false,
        'error' => 'Too many submissions from this connection. Please wait ' . ceil($rate['retryAfterSec'] / 60) . ' minute(s) before trying again.'
    ]);
    exit;
}

$config = loadEnvConfig();
$recaptchaCheck = verifyRecaptcha($recaptchaToken, getConf($config, 'RECAPTCHA_SECRET_KEY'));
if (!$recaptchaCheck['valid']) {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'error' => 'Security verification failed. If you are human, please call our direct helpline: +91 99880 46446.'
    ]);
    exit;
}

if ($name === '' || $email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Valid name and email are required fields.']);
    exit;
}

$adminEmail = getConf($config, 'ADMIN_EMAIL', 'theholykidspublication@gmail.com');
$adminName = getConf($config, 'ADMIN_NAME', 'Holy Kids Publication');
$smtpHost = getConf($config, 'SMTP_HOST');
$smtpPort = (int)getConf($config, 'SMTP_PORT', '587');
$smtpSecure = getConf($config, 'SMTP_SECURE', '') === 'true' || $smtpPort === 465;
$smtpUser = getConf($config, 'SMTP_USER');
$smtpPass = getConf($config, 'SMTP_PASS');

$gmailUser = getConf($config, 'GMAIL_USER', getConf($config, 'EMAIL_USER', 'theholykidspublication@gmail.com'));
$gmailPass = getConf($config, 'GMAIL_APP_PASSWORD', getConf($config, 'EMAIL_PASS'));

$useHost = $smtpHost ?: 'smtp.gmail.com';
$usePort = $smtpHost ? $smtpPort : 465;
$useSecure = $smtpHost ? $smtpSecure : true;
$useUser = $smtpHost ? $smtpUser : $gmailUser;
$usePass = $smtpHost ? $smtpPass : $gmailPass;

$orgName = $organization !== '' ? $organization : 'Not Specified';
$subjectTopic = $topic !== '' ? $topic : 'General Inquiry';

$safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$safePhone = htmlspecialchars($phone !== '' ? $phone : 'Not Specified', ENT_QUOTES, 'UTF-8');
$safeOrg = htmlspecialchars($orgName, ENT_QUOTES, 'UTF-8');
$safeTopic = htmlspecialchars($subjectTopic, ENT_QUOTES, 'UTF-8');
$safeAdminName = htmlspecialchars($adminName, ENT_QUOTES, 'UTF-8');
$safeAdminEmail = htmlspecialchars($adminEmail, ENT_QUOTES, 'UTF-8');
$cleanMessage = nl2br(htmlspecialchars($message !== '' ? $message : 'No message provided', ENT_QUOTES, 'UTF-8'));
$submittedAt = date('Y-m-d H:i:s');

$adminHtml = "
<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);\">
  <div style=\"background: #ff6d25; color: white; padding: 20px; text-align: center;\">
    <h2 style=\"margin: 0; font-size: 22px;\">New Inquiry Received</h2>
    <p style=\"margin: 5px 0 0; font-size: 14px; opacity: 0.9;\">Holy Kids Kindergarten Publishing</p>
  </div>
  <div style=\"padding: 24px; color: #163560; background: #ffffff;\">
    <table style=\"width: 100%; border-collapse: collapse; font-size: 15px;\">
      <tr><td style=\"padding: 8px 0; font-weight: bold; width: 150px; color: #555;\">Sender Name:</td><td style=\"padding: 8px 0; color: #111; font-weight: 600;\">$safeName</td></tr>
      <tr><td style=\"padding: 8px 0; font-weight: bold; color: #555;\">Email:</td><td style=\"padding: 8px 0;\"><a href=\"mailto:$safeEmail\" style=\"color: #ff6d25; text-decoration: none;\">$safeEmail</a></td></tr>
      <tr><td style=\"padding: 8px 0; font-weight: bold; color: #555;\">Phone:</td><td style=\"padding: 8px 0; color: #111;\">$safePhone</td></tr>
      <tr><td style=\"padding: 8px 0; font-weight: bold; color: #555;\">Organization / School:</td><td style=\"padding: 8px 0; color: #111;\">$safeOrg</td></tr>
      <tr><td style=\"padding: 8px 0; font-weight: bold; color: #555;\">Topic / Subject:</td><td style=\"padding: 8px 0; color: #111;\">$safeTopic</td></tr>
      <tr><td style=\"padding: 8px 0; font-weight: bold; color: #555; vertical-align: top;\">Message:</td><td style=\"padding: 8px 0; color: #111; line-height: 1.6;\">$cleanMessage</td></tr>
      <tr><td style=\"padding: 8px 0; font-weight: bold; color: #555;\">Submitted At:</td><td style=\"padding: 8px 0; color: #777; font-size: 13px;\">$submittedAt</td></tr>
    </table>
  </div>
  <div style=\"background: #f8fbff; padding: 14px 20px; font-size: 12px; color: #7b94b2; text-align: center; border-top: 1px solid #edf2f7;\">
    Sent to Admin: <strong>$safeAdminName</strong> ($safeAdminEmail) via Holy Kids Mailer
  </div>
</div>";

$autoReplyHtml = "
<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);\">
  <div style=\"background: linear-gradient(135deg, #173a6f 0%, #0d254a 100%); color: white; padding: 25px 20px; text-align: center;\">
    <h1 style=\"margin: 0; font-size: 24px;\">Holy Kids</h1>
    <p style=\"margin: 6px 0 0; font-size: 14px; color: #ffd13b; font-weight: bold;\">Making early learning easier, brighter & full of fun!</p>
  </div>
  <div style=\"padding: 28px 24px; color: #163560; background: #ffffff; line-height: 1.65; font-size: 15px;\">
    <h3 style=\"color: #ff6d25; margin-top: 0; font-size: 18px;\">Hello $safeName,</h3>
    <p>Thank you for reaching out to <strong>Holy Kids</strong>! We have received your inquiry regarding <em>\"$safeTopic\"</em>.</p>
    <p>Our academic team and admin, <strong>$safeAdminName</strong>, are reviewing your details and will get back to you with the required information, demo details, or sample kit assistance shortly.</p>
    <div style=\"background: #fdf8eb; border-left: 4px solid #ffbb00; padding: 14px 18px; border-radius: 6px; margin: 20px 0;\">
      <p style=\"margin: 0; font-size: 14px; color: #855e00;\">
        <strong>Need immediate assistance?</strong><br/>
        Call our direct academic helpline: <a href=\"tel:9988046446\" style=\"color: #ff6d25; font-weight: bold; text-decoration: none;\">+91 99880 46446</a>
      </p>
    </div>
    <p style=\"margin-bottom: 0;\">
      Warm regards,<br/>
      <strong>$safeAdminName</strong><br/>
      Administrator & Academic Coordinator<br/>
      <span style=\"color: #607a9e; font-size: 13px;\">Collared Publications (Holy Kids)</span><br/>
      <span style=\"color: #607a9e; font-size: 13px;\"># 39/3, 1st Floor, Kanakapura Road, BSK 2nd Stage, Bangalore – 560070</span><br/>
      <a href=\"https://theholykids.com\" style=\"color: #173a6f; font-size: 13px; text-decoration: underline;\">https://theholykids.com</a>
    </p>
  </div>
  <div style=\"background: #173a6f; color: #a4c2ea; padding: 12px; font-size: 11px; text-align: center;\">
    © 2026 Holy Kids Kindergarten Publishing. All rights reserved.
  </div>
</div>";

$messages = [
    [
        'to' => $adminEmail,
        'replyTo' => $email,
        'subject' => "[Holy Kids] New Inquiry from $name ($subjectTopic)",
        'html' => $adminHtml,
    ],
    [
        'to' => $email,
        'replyTo' => $adminEmail,
        'subject' => "Thank you for contacting Holy Kids, $name!",
        'html' => $autoReplyHtml,
    ],
];

if ($usePass !== '') {
    try {
        $sent = sendViaSmtp($useHost, $usePort, $useSecure, $useUser, $usePass, $adminName, $useUser, $messages);
        $autoOk = !empty($sent[1]);
        echo json_encode([
            'success' => true,
            'autoReplySent' => $autoOk,
            'message' => $autoOk
                ? "Inquiry successfully delivered to Admin ($adminEmail) and auto-reply sent!"
                : "Inquiry successfully delivered to Admin ($adminEmail)!"
        ]);
        exit;
    } catch (Exception $e1) {
        if (!$smtpHost) {
            try {
                $sent = sendViaSmtp('smtp.gmail.com', 587, false, $useUser, $usePass, $adminName, $useUser, $messages);
                $autoOk = !empty($sent[1]);
                echo json_encode([
                    'success' => true,
                    'autoReplySent' => $autoOk,
                    'message' => $autoOk
                        ? "Inquiry successfully delivered to Admin ($adminEmail) and auto-reply sent!"
                        : "Inquiry successfully delivered to Admin ($adminEmail)!"
                ]);
                exit;
            } catch (Exception $e2) {
                // Fall through to PHP mail() fallback if cPanel blocks outbound SMTP ports
            }
        }
    }
}

// Fallback to cPanel local PHP mail() if outbound SMTP ports are restricted or credentials absent
$safeHeaderEmail = str_replace(["\r", "\n"], '', $email);
$safeHeaderAdminEmail = str_replace(["\r", "\n"], '', $adminEmail);
$safeHeaderAdminName = str_replace(["\r", "\n", '"'], '', $adminName);
$mailHeadersAdmin = "MIME-Version: 1.0\r\nContent-type: text/html; charset=UTF-8\r\nFrom: $safeHeaderAdminName <$useUser>\r\nReply-To: $safeHeaderEmail\r\n";
$okAdmin = @mail($adminEmail, $messages[0]['subject'], $adminHtml, $mailHeadersAdmin);
if ($okAdmin) {
    $mailHeadersUser = "MIME-Version: 1.0\r\nContent-type: text/html; charset=UTF-8\r\nFrom: $safeHeaderAdminName <$useUser>\r\nReply-To: $safeHeaderAdminEmail\r\n";
    $okUser = @mail($email, $messages[1]['subject'], $autoReplyHtml, $mailHeadersUser);
    echo json_encode([
        'success' => true,
        'autoReplySent' => (bool)$okUser,
        'message' => $okUser
            ? "Inquiry successfully delivered to Admin ($adminEmail) and auto-reply sent!"
            : "Inquiry successfully delivered to Admin ($adminEmail)!"
    ]);
    exit;
}

http_response_code(500);
echo json_encode([
    'success' => false,
    'error' => 'Failed to send email. Please check SMTP credentials or contact +91 99880 46446.'
]);
