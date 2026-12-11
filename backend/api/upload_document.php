<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

$bid_id = $_POST["bid_id"] ?? null;
$supplier_id = $_POST["supplier_id"] ?? null;

if (!$bid_id || !$supplier_id || !isset($_FILES["document"])) {
    echo json_encode([
        "success" => false,
        "message" => "Bid, supplier and document are required."
    ]);
    exit;
}

$file = $_FILES["document"];

if ($file["error"] !== UPLOAD_ERR_OK) {
    echo json_encode([
        "success" => false,
        "message" => "File upload failed."
    ]);
    exit;
}

$allowedTypes = ["application/pdf"];
$mimeType = mime_content_type($file["tmp_name"]);

if (!in_array($mimeType, $allowedTypes)) {
    echo json_encode([
        "success" => false,
        "message" => "Only PDF documents are allowed."
    ]);
    exit;
}

if ($file["size"] > 5 * 1024 * 1024) {
    echo json_encode([
        "success" => false,
        "message" => "File must not exceed 5MB."
    ]);
    exit;
}

try {
    $check = $pdo->prepare(
        "SELECT id FROM bids WHERE id = ? AND supplier_id = ?"
    );
    $check->execute([$bid_id, $supplier_id]);

    if (!$check->fetch()) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid bid or supplier."
        ]);
        exit;
    }

    $uploadDir = __DIR__ . "/../uploads/";

    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $newName = bin2hex(random_bytes(16)) . ".pdf";
    $destination = $uploadDir . $newName;

    if (!move_uploaded_file($file["tmp_name"], $destination)) {
        throw new Exception("Could not save uploaded file.");
    }

    $relativePath = "uploads/" . $newName;

    $stmt = $pdo->prepare(
        "INSERT INTO bid_documents
         (bid_id, supplier_id, file_name, file_path)
         VALUES (?, ?, ?, ?)"
    );

    $stmt->execute([
        $bid_id,
        $supplier_id,
        basename($file["name"]),
        $relativePath
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Document uploaded successfully."
    ]);

} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Document upload failed."
    ]);
}
?>