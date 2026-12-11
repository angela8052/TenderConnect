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
                bids.id AS bid_id,
                bids.quotation,
                bids.proposal,
                bids.status AS bid_status,
                bids.submitted_at,
                tenders.title,
                tenders.reference_no,
                users.name AS supplier_name,
                users.company_name,
                users.email
            FROM bids
            INNER JOIN tenders
                ON bids.tender_id = tenders.id
            INNER JOIN users
                ON bids.supplier_id = users.id
            ORDER BY bids.submitted_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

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