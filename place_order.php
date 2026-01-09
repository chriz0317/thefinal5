<?php
// place_order.php - minimal handler to accept order POST and show confirmation
session_start();
if (empty($_SESSION['user_id'])) {
    header('Location: Cart.php?modal=login');
    exit;
}

$pdo = require __DIR__ . '/db.php';
$userId = intval($_SESSION['user_id']);
$method = $_POST['payment_method'] ?? 'cod';

// Clear the cart after order placement
try {
    $stmt = $pdo->prepare('DELETE FROM cart_items WHERE user_id = ?');
    $stmt->execute([$userId]);
} catch (Exception $e) {
    // ignore errors
}

$_SESSION['info'] = 'Order placed successfully! Payment method: ' . htmlspecialchars($method);
header('Location: order_success.php');
exit;
?>