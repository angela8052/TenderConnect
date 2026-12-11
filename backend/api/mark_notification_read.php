<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);

$notification_id = $data["notification_id"] ?? null;
$user_id = $data["user_id"] ?? null;

if (
    !$notification_id || !is_numeric($notification_id) ||
    !$user_id || !is_numeric($user_id)
) {
    echo json_encode([
        "success" => false,
        "message" => "Valid notification ID and user ID are required."
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare(
        "UPDATE notifications
         SET is_read = 1
         WHERE id = ? AND user_id = ?"
    );

    $stmt->execute([$notification_id, $user_id]);

    echo json_encode([
        "success" => true,
        "message" => "Notification marked as read."
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to update notification."
    ]);
}
?>