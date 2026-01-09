<?php
// products.php - returns JSON array of products
header('Content-Type: application/json; charset=utf-8');
$pdo = require __DIR__ . '/db.php';

$stmt = $pdo->query('SELECT id, title, description, price, image FROM products ORDER BY created_at DESC');
$rows = $stmt->fetchAll();

// ensure image path is present (if null, client can use placeholder)
foreach ($rows as &$r) {
    if (empty($r['image'])) $r['image'] = null;
}

echo json_encode($rows);
exit;

?>
