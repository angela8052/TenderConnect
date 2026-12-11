<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$user_id = $_GET["user_id"] ?? "";

if (!filter_var($user_id, FILTER_VALIDATE_INT)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Valid organisation ID is required."
    ]);
    exit;
}

try {
    $check = $pdo->prepare(
        "SELECT id FROM users WHERE id = ? AND role = 'organisation'"
    );
    $check->execute([$user_id]);

    if (!$check->fetch()) {
        http_response_code(403);
        echo json_encode([
            "success" => false,
            "message" => "Organisation account not found."
        ]);
        exit;
    }

    $stmt = $pdo->prepare(
        "SELECT id, title, reference_no, description, category,
                budget, deadline, status, created_at
         FROM tenders
         WHERE created_by = ?
         ORDER BY created_at DESC"
    );

    $stmt->execute([$user_id]);

    echo json_encode([
        "success" => true,
        "tenders" => $stmt->fetchAll()
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to retrieve organisation tenders."
    ]);
}
?>