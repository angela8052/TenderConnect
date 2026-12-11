<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

try {

    $sql = "SELECT
                bd.id AS document_id,
                bd.bid_id,
                bd.supplier_id,
                bd.file_name,
                bd.file_path,
                bd.uploaded_at,
                b.tender_id,
                b.status AS bid_status,
                u.name AS supplier_name,
                u.company_name,
                t.title AS tender_title,
                t.reference_no
            FROM bid_documents bd
            JOIN bids b ON bd.bid_id = b.id
            JOIN users u ON bd.supplier_id = u.id
            JOIN tenders t ON b.tender_id = t.id
            ORDER BY bd.uploaded_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    $documents = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "documents" => $documents
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to retrieve documents.",
        "error" => $e->getMessage()
    ]);
}
?>