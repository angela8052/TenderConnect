<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$organisation_id = $_GET["user_id"] ?? "";

if (!filter_var($organisation_id, FILTER_VALIDATE_INT)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Valid organisation ID is required."
    ]);
    exit;
}

try {

    // Verify organisation account
    $check = $pdo->prepare(
        "SELECT id FROM users
         WHERE id = ? AND role = 'organisation'"
    );

    $check->execute([$organisation_id]);

    if (!$check->fetch()) {
        http_response_code(403);
        echo json_encode([
            "success" => false,
            "message" => "Organisation account not found."
        ]);
        exit;
    }

    // Retrieve bids for this organisation's tenders
    $stmt = $pdo->prepare(
        "SELECT
            b.id AS bid_id,
            b.tender_id,
            b.supplier_id,
            b.quotation,
            b.proposal,
            b.status,
            b.submitted_at,
            t.title AS tender_title,
            t.reference_no,
            u.name AS supplier_name,
            u.company_name,
            u.email AS supplier_email,
            u.phone AS supplier_phone

        FROM bids b

        INNER JOIN tenders t
            ON b.tender_id = t.id

        INNER JOIN users u
            ON b.supplier_id = u.id

        WHERE t.created_by = ?

        ORDER BY b.submitted_at DESC"
    );

    $stmt->execute([$organisation_id]);

    $bids = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "total_bids" => count($bids),
        "bids" => $bids
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to retrieve organisation bids.",
        "error" => $e->getMessage()
    ]);
}
?>