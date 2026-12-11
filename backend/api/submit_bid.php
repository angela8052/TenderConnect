<?php
ini_set('display_errors',1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);

$tender_id = $data["tender_id"] ?? null;
$supplier_id = $data["supplier_id"] ?? null;
$quotation = $data["quotation"] ?? null;
$proposal = trim($data["proposal"] ?? "");

if (
    !$tender_id ||
    !$supplier_id ||
    !is_numeric($quotation) ||
    $quotation <= 0 ||
    $proposal === ""
) {
    echo json_encode([
        "success" => false,
        "message" => "Please provide all required application details."
    ]);
    exit;
}

try {
    // Confirm that the tender exists and is open
    $checkTender = $pdo->prepare(
        "SELECT id FROM tenders WHERE id = ? AND status = 'open'"
    );
    $checkTender->execute([$tender_id]);

    if (!$checkTender->fetch()) {
        echo json_encode([
            "success" => false,
            "message" => "Tender is unavailable or closed."
        ]);
        exit;
    }

    // Save the supplier's bid
    $sql = "INSERT INTO bids
            (tender_id, supplier_id, quotation, proposal, status, submitted_at)
            VALUES (?, ?, ?, ?, 'pending', NOW())";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $tender_id,
        $supplier_id,
        $quotation,
        $proposal
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Tender application submitted successfully.",
        "bid_id" => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {

    if ($e->getCode() == "23000") {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "You have already submitted a bid for this tender."
        ]);
        exit;
    }

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to submit tender application."
    ]);
}
?>