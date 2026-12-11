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

$bid_id = $data["bid_id"] ?? null;
$status = $data["status"] ?? null;
$organisation_id = $data["organisation_id"] ?? null;

$allowed_statuses = ["accepted", "rejected"];

if (
    !$bid_id ||
    !filter_var($bid_id, FILTER_VALIDATE_INT) ||
    !filter_var($organisation_id, FILTER_VALIDATE_INT) ||
    !in_array($status, $allowed_statuses, true)
) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid bid ID, organisation ID or status."
    ]);
    exit;
}

try {
    $pdo->beginTransaction();

    // Verify that the organisation owns this tender
    $stmt = $pdo->prepare(
        "SELECT b.id, b.supplier_id
         FROM bids b
         INNER JOIN tenders t ON b.tender_id = t.id
         WHERE b.id = ? AND t.created_by = ?
         FOR UPDATE"
    );

    $stmt->execute([$bid_id, $organisation_id]);
    $bid = $stmt->fetch();

    if (!$bid) {
        throw new Exception(
            "Bid not found or you are not authorised to update it."
        );
    }

    // Update bid status
    $stmt = $pdo->prepare(
        "UPDATE bids SET status = ? WHERE id = ?"
    );

    $stmt->execute([$status, $bid_id]);

    // Notify supplier
    $message = $status === "accepted"
        ? "Congratulations! Your bid has been accepted."
        : "Your bid has been rejected.";

    $stmt = $pdo->prepare(
        "INSERT INTO notifications
        (user_id, bid_id, message, is_read)
        VALUES (?, ?, ?, 0)"
    );

    $stmt->execute([
        $bid["supplier_id"],
        $bid_id,
        $message
    ]);

    $pdo->commit();

    echo json_encode([
        "success" => true,
        "message" => "Bid updated and supplier notified."
    ]);

} catch (Exception $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>