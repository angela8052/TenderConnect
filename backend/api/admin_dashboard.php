<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/../config/database.php";

try {

    $users = $pdo->query(
        "SELECT id, name, email, role, status
         FROM users
         ORDER BY id DESC"
    )->fetchAll();

    $tenders = $pdo->query(
        "SELECT *
         FROM tenders
         ORDER BY id DESC"
    )->fetchAll();

    $bids = $pdo->query(
        "SELECT *
         FROM bids
         ORDER BY id DESC"
    )->fetchAll();

    echo json_encode([
        "success" => true,
        "users" => $users,
        "tenders" => $tenders,
        "bids" => $bids
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Failed to load admin dashboard.",
        "error" => $e->getMessage()
    ]);
}

?>