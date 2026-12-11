<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$supplier_id = $_GET["supplier_id"] ?? null;

if (!$supplier_id || !is_numeric($supplier_id)) {
    echo json_encode([
        "success" => false,
        "message" => "Valid supplier ID is required."
    ]);
    exit;
}

try {
    $sql = "SELECT
                bids.id,
                bids.tender_id,
                bids.supplier_id,
                bids.quotation,
                bids.proposal,
                bids.status,
                bids.submitted_at,
                tenders.title,
                tenders.reference_no,
                tenders.category,
                tenders.deadline
            FROM bids
            INNER JOIN tenders
                ON bids.tender_id = tenders.id
            WHERE bids.supplier_id = ?
            ORDER BY bids.submitted_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$supplier_id]);

    echo json_encode([
        "success" => true,
        "bids" => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>