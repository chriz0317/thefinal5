<?php
// register.php - register a new user
session_start();
/**
 * Uses db.php which returns a PDO instance.
 * Supports two modes:
 *  - traditional form POST (application/x-www-form-urlencoded) -> redirects back to login.html on error
 *  - JSON API POST (Content-Type: application/json) -> returns JSON response (for fetch/ajax clients)
 */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method Not Allowed');
}

$isJson = strpos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== false;

$pdo = null;
try {
    $pdo = require __DIR__ . '/db.php';
} catch (Exception $e) {
    // log the error for debugging
    @file_put_contents(__DIR__ . '/error.log', "[" . date('c') . "] register.php require db.php error: " . $e->getMessage() . "\n", FILE_APPEND);
    if ($isJson) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Server error: could not connect to database']);
        exit;
    }
    $_SESSION['reg_errors'] = ['Registration failed: server error (db connection)'];
    header('Location: login.html');
    exit;
}

// read input depending on content type
if ($isJson) {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true) ?: [];
    $name = trim($data['name'] ?? '');
    $email = strtolower(trim($data['email'] ?? ''));
    $password = $data['password'] ?? '';
    $contact = trim($data['contact'] ?? '');
    // For JSON API we do not require CSRF token (same-origin fetch in your UI). If you need CSRF for API, include and validate it here.
} else {
    $name = trim($_POST['name'] ?? '');
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    $contact = trim($_POST['contact'] ?? '');
    $csrf = $_POST['csrf_token'] ?? '';

    // validate CSRF for form submissions
    if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $csrf)) {
        $_SESSION['reg_errors'] = ['Invalid CSRF token'];
        header('Location: login.html');
        exit;
    }
}

$errors = [];
if (!$name) $errors[] = 'Name required';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Valid email required';
if (strlen($password) < 6) $errors[] = 'Password must be at least 6 characters';

if ($errors) {
    if ($isJson) {
        http_response_code(422);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => implode('; ', $errors), 'errors' => $errors]);
        exit;
    }
    $_SESSION['reg_errors'] = $errors;
    header('Location: login.html');
    exit;
}

try {
    // check existing
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        if ($isJson) {
            http_response_code(409);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['error' => 'Email already registered']);
            exit;
        }
        $_SESSION['reg_errors'] = ['Email already registered'];
        header('Location: login.html');
        exit;
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    // create user with default role 'user' (schema.sql contains role column)
    $stmt = $pdo->prepare('INSERT INTO users (name, email, password, contact, role) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$name, $email, $hash, $contact, 'user']);

    $userId = $pdo->lastInsertId();
    // set session for normal form flow
    $_SESSION['user_id'] = $userId;
    $_SESSION['user_email'] = $email;
    $_SESSION['user_name'] = $name;

    if ($isJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['user' => ['id' => $userId, 'email' => $email, 'name' => $name]]);
        exit;
    }

    header('Location: index.php');
    exit;

} catch (Exception $e) {
    // Log exception details to error.log for debugging
    @file_put_contents(__DIR__ . '/error.log', "[" . date('c') . "] register.php exception: " . $e->getMessage() . "\n" . $e->getTraceAsString() . "\n", FILE_APPEND);
    // Show detailed error during development
    if ($isJson) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
        exit;
    }
    $_SESSION['reg_errors'] = ['Registration failed: server error'];
    header('Location: login.html');
    exit;
}

?>
