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

$title = trim($data["title"] ?? "");
$reference_no = trim($data["reference_no"] ?? "");
$description = trim($data["description"] ?? "");
$category = trim($data["category"] ?? "");
$budget = $data["budget"] ?? "";
$deadline = $data["deadline"] ?? "";
$created_by = $data["created_by"] ?? "";

if (
    !$title || !$reference_no || !$description ||
    !$category || !$budget || !$deadline || !$created_by
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Please fill in all required fields."
    ]);
    exit;
}

if (!is_numeric($budget) || $budget <= 0 || !filter_var($created_by, FILTER_VALIDATE_INT)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid budget or organisation ID."
    ]);
    exit;
}

try {
    // Confirm that the account belongs to an organisation
    $check = $pdo->prepare(
        "SELECT id FROM users WHERE id = ? AND role = 'organisation'"
    );
    $check->execute([$created_by]);

    if (!$check->fetch()) {
        http_response_code(403);
        echo json_encode([
            "success" => false,
            "message" => "Only organisation accounts can publish tenders."
        ]);
        exit;
    }

    $stmt = $pdo->prepare(
        "INSERT INTO tenders
        (title, reference_no, description, category, budget,
         deadline, status, created_by)
        VALUES (?, ?, ?, ?, ?, ?, 'open', ?)"
    );

    $stmt->execute([
        $title,
        $reference_no,
        $description,
        $category,
        $budget,
        $deadline,
        $created_by
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Tender published successfully.",
        "tender_id" => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to publish tender.",
        "error" => $e->getMessage()
    ]);
}
?>