<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

const LEVEL_CONFIG = [
    1 => ['objects' => 35, 'targets' => 5, 'time' => 75],
    2 => ['objects' => 50, 'targets' => 7, 'time' => 70],
    3 => ['objects' => 65, 'targets' => 9, 'time' => 65],
    4 => ['objects' => 72, 'targets' => 10, 'time' => 62],
    5 => ['objects' => 80, 'targets' => 11, 'time' => 60],
    6 => ['objects' => 85, 'targets' => 12, 'time' => 55],
    7 => ['objects' => 90, 'targets' => 12, 'time' => 52],
    8 => ['objects' => 95, 'targets' => 13, 'time' => 50],
    9 => ['objects' => 100, 'targets' => 14, 'time' => 48],
    10 => ['objects' => 105, 'targets' => 15, 'time' => 45],
];

/**
 * Escapes any string for safe HTML output.
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Sends a JSON response with safe hex escaping for HTML-sensitive characters.
 */
function sendJson(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(
        $payload,
        JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE
    );
    exit;
}

/**
 * Reads and decodes a JSON request body safely.
 */
function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

/**
 * Cleans and validates a player name (1 to 20 printable characters).
 */
function sanitizePlayerName(string $name): string
{
    $clean = preg_replace('/[\x00-\x1F\x7F]/u', '', trim($name)) ?? '';
    if (mb_strlen($clean, 'UTF-8') > 20) {
        $clean = mb_substr($clean, 0, 20, 'UTF-8');
    }
    return $clean;
}

/**
 * Computes authoritative score and stars on the server.
 */
function calculateServerResult(
    int $level,
    int $targetsFound,
    int $requiredTargets,
    int $maxTime,
    int $timeRemaining,
    int $wrongClicks,
    int $hintsUsed,
    int $comboBonus
): array {
    $won = ($targetsFound === $requiredTargets);
    $maxComboBonus = max(0, ($targetsFound - 1) * 75);
    $safeCombo = min(max(0, $comboBonus), $maxComboBonus);

    if (!$won) {
        $score = max(0, ($targetsFound * 50) + $safeCombo - ($wrongClicks * 25) - ($hintsUsed * 25));
        return ['won' => false, 'score' => $score, 'stars' => 0];
    }

    $baseScore = $targetsFound * 100;
    $timeBonus = $timeRemaining * 15;
    $levelBonus = $level * 150;
    $penalty = ($wrongClicks * 25) + ($hintsUsed * 50);
    $score = max(100, $baseScore + $timeBonus + $levelBonus + $safeCombo - $penalty);

    $ratio = $maxTime > 0 ? ($timeRemaining / $maxTime) : 0;
    if ($ratio >= 0.5 && $wrongClicks <= 1 && $hintsUsed === 0) {
        $stars = 3;
    } elseif ($ratio >= 0.25) {
        $stars = 2;
    } else {
        $stars = 1;
    }

    return ['won' => true, 'score' => $score, 'stars' => $stars];
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'get_session' && $method === 'GET') {
    $name = isset($_SESSION['player_name']) ? (string)$_SESSION['player_name'] : '';
    sendJson([
        'ok' => true,
        'playerName' => $name,
    ]);
}

if ($action === 'set_name' && $method === 'POST') {
    $body = readJsonBody();
    $name = sanitizePlayerName((string)($body['playerName'] ?? ''));

    if ($name === '') {
        sendJson([
            'ok' => false,
            'error' => 'Please enter a valid player name.',
        ], 400);
    }

    $_SESSION['player_name'] = $name;

    sendJson([
        'ok' => true,
        'playerName' => $name,
    ]);
}

if ($action === 'start_level' && $method === 'POST') {
    $body = readJsonBody();
    $level = filter_var($body['level'] ?? null, FILTER_VALIDATE_INT);

    if ($level === false || !isset(LEVEL_CONFIG[$level])) {
        sendJson([
            'ok' => false,
            'error' => 'Invalid level selected.',
        ], 400);
    }

    $_SESSION['active_run'] = [
        'level' => $level,
        'started_at' => time(),
        'submitted' => false,
    ];

    sendJson([
        'ok' => true,
        'level' => $level,
    ]);
}

if ($action === 'submit_score' && $method === 'POST') {
    $body = readJsonBody();

    $sessionName = isset($_SESSION['player_name']) ? (string)$_SESSION['player_name'] : '';
    $bodyName = sanitizePlayerName((string)($body['playerName'] ?? ''));
    $playerName = $sessionName !== '' ? $sessionName : $bodyName;

    if ($playerName === '') {
        sendJson([
            'ok' => false,
            'error' => 'Player name is missing from session.',
        ], 400);
    }
    $_SESSION['player_name'] = $playerName;

    $level = filter_var($body['level'] ?? null, FILTER_VALIDATE_INT);
    $targetsFound = filter_var($body['targetsFound'] ?? null, FILTER_VALIDATE_INT);
    $timeRemaining = filter_var($body['timeRemaining'] ?? null, FILTER_VALIDATE_INT);
    $wrongClicks = filter_var($body['wrongClicks'] ?? null, FILTER_VALIDATE_INT);
    $hintsUsed = filter_var($body['hintsUsed'] ?? null, FILTER_VALIDATE_INT);
    $comboBonus = isset($body['comboBonus']) ? filter_var($body['comboBonus'], FILTER_VALIDATE_INT) : 0;

    if (
        $level === false || !isset(LEVEL_CONFIG[$level]) ||
        $targetsFound === false ||
        $timeRemaining === false ||
        $wrongClicks === false ||
        $hintsUsed === false ||
        $comboBonus === false
    ) {
        sendJson([
            'ok' => false,
            'error' => 'Invalid game values submitted.',
        ], 400);
    }

    $cfg = LEVEL_CONFIG[$level];

    // Reject impossible bounds
    $maxComboBonus = max(0, ($targetsFound - 1) * 75);
    if (
        $targetsFound < 0 || $targetsFound > $cfg['targets'] ||
        $timeRemaining < 0 || $timeRemaining > $cfg['time'] ||
        $wrongClicks < 0 || $wrongClicks > 50 ||
        $hintsUsed < 0 || $hintsUsed > 3 ||
        $comboBonus < 0 || $comboBonus > $maxComboBonus
    ) {
        sendJson([
            'ok' => false,
            'error' => 'Impossible score values rejected.',
        ], 400);
    }

    // Cannot end early with leftover time unless all targets were found
    if ($targetsFound < $cfg['targets'] && $timeRemaining > 0) {
        sendJson([
            'ok' => false,
            'error' => 'Impossible state: time left without finding all targets.',
        ], 400);
    }

    // Wrong clicks deduct 5s each, so remaining time cannot exceed maxTime - wrongClicks * 5
    $maxPossibleRemaining = max(0, $cfg['time'] - ($wrongClicks * 5));
    if ($timeRemaining > $maxPossibleRemaining) {
        sendJson([
            'ok' => false,
            'error' => 'Impossible remaining time for given wrong clicks.',
        ], 400);
    }

    $timeTaken = $cfg['time'] - $timeRemaining;

    // Validate against active server-tracked run when present
    $activeRun = $_SESSION['active_run'] ?? null;
    if (!is_array($activeRun) || ($activeRun['level'] ?? 0) !== $level) {
        sendJson([
            'ok' => false,
            'error' => 'No active level run found in session.',
        ], 400);
    }
    if (!empty($activeRun['submitted'])) {
        sendJson([
            'ok' => false,
            'error' => 'Score for this run was already submitted.',
        ], 400);
    }

    $wallElapsed = max(0, time() - (int)$activeRun['started_at']);
    $maxPlausibleGameElapsed = $wallElapsed + ($wrongClicks * 5) + 2;
    if ($timeTaken > $maxPlausibleGameElapsed) {
        sendJson([
            'ok' => false,
            'error' => 'Impossible completion time rejected.',
        ], 400);
    }

    $_SESSION['active_run']['submitted'] = true;

    $calc = calculateServerResult(
        $level,
        $targetsFound,
        $cfg['targets'],
        $cfg['time'],
        $timeRemaining,
        $wrongClicks,
        $hintsUsed,
        $comboBonus
    );

    $pdo = getDbConnection();
    if ($pdo === null) {
        sendJson([
            'ok' => true,
            'dbConnected' => false,
            'saved' => false,
            'score' => $calc['score'],
            'stars' => $calc['stars'],
            'playerName' => $playerName,
            'message' => 'Database is not connected. Score could not be saved, but you can keep playing!',
        ]);
    }

    try {
        $stmt = $pdo->prepare(
            'INSERT INTO scores (player_name, level, score, time_remaining, time_taken, stars, created_at)
             VALUES (:player_name, :level, :score, :time_remaining, :time_taken, :stars, NOW())'
        );
        $stmt->execute([
            ':player_name' => $playerName,
            ':level' => $level,
            ':score' => $calc['score'],
            ':time_remaining' => $timeRemaining,
            ':time_taken' => $timeTaken,
            ':stars' => $calc['stars'],
        ]);

        sendJson([
            'ok' => true,
            'dbConnected' => true,
            'saved' => true,
            'score' => $calc['score'],
            'stars' => $calc['stars'],
            'playerName' => $playerName,
            'message' => 'Score saved to leaderboard!',
        ]);
    } catch (PDOException $e) {
        sendJson([
            'ok' => true,
            'dbConnected' => false,
            'saved' => false,
            'score' => $calc['score'],
            'stars' => $calc['stars'],
            'playerName' => $playerName,
            'message' => 'Could not save to database right now. You can keep playing!',
        ]);
    }
}

if ($action === 'leaderboard' && $method === 'GET') {
    $pdo = getDbConnection();
    if ($pdo === null) {
        sendJson([
            'ok' => true,
            'dbConnected' => false,
            'scores' => [],
            'message' => 'Database is not connected right now. Start MySQL in XAMPP and import database.sql to view saved scores.',
        ]);
    }

    try {
        $stmt = $pdo->prepare(
            'SELECT player_name, level, score, time_remaining, time_taken, stars, created_at
             FROM scores
             ORDER BY score DESC, level DESC, time_remaining DESC, created_at ASC
             LIMIT 10'
        );
        $stmt->execute();
        $rows = $stmt->fetchAll();

        $scores = [];
        foreach ($rows as $row) {
            $ts = strtotime((string)$row['created_at']);
            $dateText = $ts ? date('d M Y, H:i', $ts) : (string)$row['created_at'];
            $scores[] = [
                'playerName' => (string)$row['player_name'],
                'level' => (int)$row['level'],
                'score' => (int)$row['score'],
                'timeRemaining' => (int)$row['time_remaining'],
                'timeTaken' => (int)$row['time_taken'],
                'stars' => (int)$row['stars'],
                'date' => $dateText,
            ];
        }

        sendJson([
            'ok' => true,
            'dbConnected' => true,
            'scores' => $scores,
        ]);
    } catch (PDOException $e) {
        sendJson([
            'ok' => true,
            'dbConnected' => false,
            'scores' => [],
            'message' => 'Database table not ready. Import database.sql in phpMyAdmin to enable the leaderboard.',
        ]);
    }
}

sendJson([
    'ok' => false,
    'error' => 'Unknown API action.',
], 404);
