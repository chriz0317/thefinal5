<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// db.php - PDO connection
$host = '127.0.0.1'; // Using IP instead of localhost
$db   = 'eshop';
$user = 'root';
$pass = '';  // Default XAMPP root password is empty
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$opts = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $opts);
} catch (PDOException $e) {
    // Show detailed error during development
    http_response_code(500);
    echo 'Database connection error: ' . $e->getMessage();
    exit;
}

return $pdo;

?>
