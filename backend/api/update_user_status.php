<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data["user_id"] ?? null;
$status = $data["status"] ?? null;

if (
    !filter_var($user_id, FILTER_VALIDATE_INT) ||
    !in_array($status, ["active", "inactive"], true)
) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user ID or status."
    ]);
    exit;
}

try {

    $stmt = $pdo->prepare(
        "UPDATE users SET status = ? WHERE id = ?"
    );

    $stmt->execute([$status, $user_id]);

    echo json_encode([
        "success" => true,
        "message" => "User status updated successfully."
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to update user status."
    ]);
}

?>