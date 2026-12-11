<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$user_id = $_GET["user_id"] ?? null;

if (!$user_id || !is_numeric($user_id)) {
    echo json_encode([
        "success" => false,
        "message" => "Valid user ID is required."
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare(
        "SELECT id, bid_id, message, is_read, created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC"
    );

    $stmt->execute([$user_id]);

    echo json_encode([
        "success" => true,
        "notifications" => $stmt->fetchAll()
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to retrieve notifications."
    ]);
}
?>