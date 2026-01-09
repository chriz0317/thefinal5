<?php
session_start();
require_once 'db.php';

header('Content-Type: application/json');

// Check if user is logged in (server sets user_id on successful login)
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'login_required']);
    exit;
}

$user_id = intval($_SESSION['user_id']);

// Handle POST request to add item to cart
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['product_id']) || !isset($data['quantity'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid request']);
        exit;
    }

    $product_id = intval($data['product_id']);
    $quantity = intval($data['quantity']);

    // Check if product already in cart
    $stmt = $pdo->prepare('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?');
    $stmt->execute([$user_id, $product_id]);
    $existing = $stmt->fetch();

    if ($existing) {
        // Update quantity
        $stmt = $pdo->prepare('UPDATE cart_items SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?');
        $stmt->execute([$quantity, $user_id, $product_id]);
    } else {
        // Insert new item
        $stmt = $pdo->prepare('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)');
        $stmt->execute([$user_id, $product_id, $quantity]);
    }

    // Get updated cart count
    $stmt = $pdo->prepare('SELECT SUM(quantity) as count FROM cart_items WHERE user_id = ?');
    $stmt->execute([$user_id]);
    $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'] ?? 0;

    echo json_encode([
        'success' => true,
        'message' => 'Item added to cart',
        'cart_count' => $count
    ]);
    exit;
}

// Handle PUT request to set quantity
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (!isset($data['product_id']) || !isset($data['quantity'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid request']);
        exit;
    }
    $product_id = intval($data['product_id']);
    $quantity = intval($data['quantity']);

    if ($quantity <= 0) {
        // remove item
        $stmt = $pdo->prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?');
        $stmt->execute([$user_id, $product_id]);
    } else {
        $stmt = $pdo->prepare('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?');
        $stmt->execute([$quantity, $user_id, $product_id]);
    }

    $stmt = $pdo->prepare('SELECT SUM(quantity) as count FROM cart_items WHERE user_id = ?');
    $stmt->execute([$user_id]);
    $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'] ?? 0;

    echo json_encode(['success' => true, 'cart_count' => $count]);
    exit;
}

// Handle DELETE request to remove item
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (!isset($data['product_id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid request']);
        exit;
    }
    $product_id = intval($data['product_id']);
    $stmt = $pdo->prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?');
    $stmt->execute([$user_id, $product_id]);

    $stmt = $pdo->prepare('SELECT SUM(quantity) as count FROM cart_items WHERE user_id = ?');
    $stmt->execute([$user_id]);
    $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'] ?? 0;

    echo json_encode(['success' => true, 'cart_count' => $count]);
    exit;
}

// Handle GET request to fetch cart items
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('
        SELECT ci.*, p.title, p.price, p.image
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.user_id = ?
        ORDER BY ci.added_at DESC
    ');
    $stmt->execute([$user_id]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'items' => $items,
        'cart_count' => array_sum(array_column($items, 'quantity'))
    ]);
    exit;
}