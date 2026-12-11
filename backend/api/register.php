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

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";
$company_name = trim($data["company_name"] ?? "");
$phone = trim($data["phone"] ?? "");
$role = $data["role"] ?? "supplier";

// Validate required fields
if (!$name || !$email || !$password) {
    echo json_encode([
        "success" => false,
        "message" => "Name, email and password are required."
    ]);
    exit;
}

// Only public supplier and organisation registration
if (!in_array($role, ["supplier", "organisation"], true)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid registration role."
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email address."
    ]);
    exit;
}

if (strlen($password) < 8) {
    echo json_encode([
        "success" => false,
        "message" => "Password must be at least 8 characters."
    ]);
    exit;
}

if ($role === "organisation" && !$company_name) {
    echo json_encode([
        "success" => false,
        "message" => "Organisation name is required."
    ]);
    exit;
}

try {

    $check = $pdo->prepare(
        "SELECT id FROM users WHERE email = ?"
    );

    $check->execute([$email]);

    if ($check->fetch()) {
        echo json_encode([
            "success" => false,
            "message" => "Email address is already registered."
        ]);
        exit;
    }

    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    $stmt = $pdo->prepare(
        "INSERT INTO users
        (name, email, password, company_name, phone, role)
        VALUES (?, ?, ?, ?, ?, ?)"
    );

    $stmt->execute([
        $name,
        $email,
        $hashedPassword,
        $company_name ?: null,
        $phone ?: null,
        $role
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Registration successful. You can now log in."
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Registration failed."
    ]);
}
?>