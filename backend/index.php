<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/config/database.php";

/* HELPER FUNCTIONS */

function respond($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function input() {
    return json_decode(file_get_contents("php://input"), true) ?? [];
}

function currentUser($pdo) {

    $headers = getallheaders();
    $auth = $headers["Authorization"] ?? "";

    if (!preg_match('/Bearer\s+(.+)/', $auth, $matches)) {
        respond(["message" => "Unauthorized"], 401);
    }

    $token = trim($matches[1]);
    $tokenHash = hash("sha256", $token);

    $stmt = $pdo->prepare("
        SELECT u.*
        FROM api_tokens a
        JOIN users u ON u.id = a.user_id
        WHERE a.token_hash = ?
        AND a.expires_at > NOW()
        LIMIT 1
    ");

    $stmt->execute([$tokenHash]);
    $user = $stmt->fetch();

    if (!$user) {
        respond(["message" => "Invalid or expired token"], 401);
    }

    if (($user["status"] ?? "active") === "inactive") {
        respond(["message" => "Your account has been deactivated."], 403);
    }

    return $user;
}

function requireRole($user, $role) {
    if ($user["role"] !== $role) {
        respond(["message" => "Access denied"], 403);
    }
}

function logActivity($pdo, $userId, $action) {
    try {
        $stmt = $pdo->prepare("
            INSERT INTO activity_logs (user_id, action)
            VALUES (?, ?)
        ");
        $stmt->execute([$userId, $action]);
    } catch (PDOException $e) {
        // Activity logging should not interrupt the main action.
    }
}

/* ROUTING */

$route = $_GET["route"] ?? "";
$method = $_SERVER["REQUEST_METHOD"];


/* REGISTER */

if ($route === "register" && $method === "POST") {

    $data = input();

    $name = trim($data["name"] ?? "");
    $email = trim($data["email"] ?? "");
    $password = $data["password"] ?? "";
    $company = trim($data["company_name"] ?? "");
    $phone = trim($data["phone"] ?? "");

    if (!$name || !$email || !$password) {
        respond(["message" => "Please fill in all required fields"], 400);
    }

    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        respond(["message" => "Email already registered"], 409);
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare("
        INSERT INTO users
        (name, email, password, company_name, phone, role, status)
        VALUES (?, ?, ?, ?, ?, 'supplier', 'active')
    ");

    $stmt->execute([
        $name,
        $email,
        $hashedPassword,
        $company,
        $phone
    ]);

    respond([
        "success" => true,
        "message" => "Registration successful"
    ]);
}


/* LOGIN */

if ($route === "login" && $method === "POST") {

    $data = input();

    $stmt = $pdo->prepare("
        SELECT *
        FROM users
        WHERE email = ?
        LIMIT 1
    ");

    $stmt->execute([$data["email"] ?? ""]);
    $user = $stmt->fetch();

    if (
        !$user ||
        !password_verify($data["password"] ?? "", $user["password"])
    ) {
        respond(["message" => "Incorrect email or password"], 401);
    }

    // Block deactivated accounts before creating a token.
    if (($user["status"] ?? "active") === "inactive") {
        respond([
            "success" => false,
            "message" => "Your account has been deactivated. Please contact the administrator."
        ], 403);
    }

    $token = bin2hex(random_bytes(32));
    $tokenHash = hash("sha256", $token);

    $stmt = $pdo->prepare("
        INSERT INTO api_tokens (user_id, token_hash, expires_at)
        VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 DAY))
    ");

    $stmt->execute([$user["id"], $tokenHash]);

    logActivity($pdo, $user["id"], "User logged in");

    respond([
        "success" => true,
        "message" => "Login successful",
        "token" => $token,
        "user" => [
            "id" => $user["id"],
            "name" => $user["name"],
            "email" => $user["email"],
            "role" => $user["role"]
        ]
    ]);
}


/* VIEW TENDERS WITH SEARCH AND CATEGORY FILTER */

if ($route === "tenders" && $method === "GET") {

    $search = trim($_GET["search"] ?? "");
    $category = trim($_GET["category"] ?? "");

    $sql = "
        SELECT t.*, u.name AS organisation
        FROM tenders t
        JOIN users u ON u.id = t.created_by
        WHERE t.status = 'open'
        AND t.deadline > NOW()
        AND (
            t.title LIKE ?
            OR t.category LIKE ?
            OR t.reference_no LIKE ?
        )
    ";

    $term = "%$search%";
    $params = [$term, $term, $term];

    if ($category !== "") {
        $sql .= "
            AND LOWER(REPLACE(t.category, ' ', '')) =
                LOWER(REPLACE(?, ' ', ''))
        ";
        $params[] = $category;
    }

    $sql .= " ORDER BY t.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    respond($stmt->fetchAll());
}

/* VIEW SINGLE TENDER DETAILS */

if ($route === "tender" && $method === "GET") {

    $tenderId = $_GET["id"] ?? null;

    if (!filter_var($tenderId, FILTER_VALIDATE_INT)) {
        respond([
            "success" => false,
            "message" => "Invalid tender ID"
        ], 400);
    }

    $stmt = $pdo->prepare("
        SELECT t.*, u.name AS organisation
        FROM tenders t
        JOIN users u ON u.id = t.created_by
        WHERE t.id = ?
        LIMIT 1
    ");

    $stmt->execute([$tenderId]);

    $tender = $stmt->fetch();

    if (!$tender) {
        respond([
            "success" => false,
            "message" => "Tender not found"
        ], 404);
    }

    respond($tender);
}


/* CREATE TENDER */

if ($route === "create-tender" && $method === "POST") {

    $user = currentUser($pdo);
    requireRole($user, "admin");

    $data = input();

    $stmt = $pdo->prepare("
        INSERT INTO tenders
        (title, reference_no, description, category, budget, deadline, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'open', ?, NOW())
    ");

    $stmt->execute([
        $data["title"] ?? "",
        $data["reference_no"] ?? "",
        $data["description"] ?? "",
        $data["category"] ?? "",
        $data["budget"] ?? 0,
        $data["deadline"] ?? "",
        $user["id"]
    ]);

    logActivity($pdo, $user["id"], "Created a tender");

    respond([
        "success" => true,
        "message" => "Tender published successfully"
    ]);
}


/* SUBMIT BID */

if ($route === "submit-bid" && $method === "POST") {

    $user = currentUser($pdo);
    requireRole($user, "supplier");

    $data = input();

    $tenderId = $data["tender_id"] ?? null;

    if (!$tenderId) {
        respond(["message" => "Tender ID is required"], 400);
    }

    $stmt = $pdo->prepare("
        SELECT id FROM tenders
        WHERE id = ?
        AND status = 'open'
        AND deadline > NOW()
    ");

    $stmt->execute([$tenderId]);

    if (!$stmt->fetch()) {
        respond(["message" => "Tender is not available"], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO bids
        (tender_id, supplier_id, quotation, proposal, status, submitted_at)
        VALUES (?, ?, ?, ?, 'pending', NOW())
    ");

    $stmt->execute([
        $tenderId,
        $user["id"],
        $data["quotation"] ?? "",
        $data["proposal"] ?? ""
    ]);

    logActivity($pdo, $user["id"], "Submitted a bid");

    respond([
        "success" => true,
        "message" => "Bid submitted successfully",
        "bid_id" => $pdo->lastInsertId()
    ]);
}


/* MY BIDS */

if ($route === "my-bids" && $method === "GET") {

    $user = currentUser($pdo);

    $stmt = $pdo->prepare("
        SELECT b.*, t.title AS tender_title, t.reference_no
        FROM bids b
        JOIN tenders t ON t.id = b.tender_id
        WHERE b.supplier_id = ?
        ORDER BY b.submitted_at DESC
    ");

    $stmt->execute([$user["id"]]);

    respond($stmt->fetchAll());
}


/* ADMIN BIDS */

if ($route === "admin-bids" && $method === "GET") {

    $user = currentUser($pdo);
    requireRole($user, "admin");

    $stmt = $pdo->query("
        SELECT
            b.*,
            t.title AS tender_title,
            u.name AS supplier_name,
            u.company_name
        FROM bids b
        JOIN tenders t ON t.id = b.tender_id
        JOIN users u ON u.id = b.supplier_id
        ORDER BY b.submitted_at DESC
    ");

    respond($stmt->fetchAll());
}


/* EVALUATE BID */

if ($route === "evaluate-bid" && $method === "POST") {

    $user = currentUser($pdo);
    requireRole($user, "admin");

    $data = input();

    $bidId = $data["bid_id"] ?? null;
    $status = $data["status"] ?? "";

    if (!$bidId || !in_array($status, ["accepted", "rejected"], true)) {
        respond(["message" => "Invalid bid ID or status"], 400);
    }

    $stmt = $pdo->prepare("
        SELECT tender_id, supplier_id
        FROM bids
        WHERE id = ?
    ");

    $stmt->execute([$bidId]);
    $bid = $stmt->fetch();

    if (!$bid) {
        respond(["message" => "Bid not found"], 404);
    }

    $stmt = $pdo->prepare("
        UPDATE bids SET status = ? WHERE id = ?
    ");
    $stmt->execute([$status, $bidId]);

    if ($status === "accepted") {

        $stmt = $pdo->prepare("
            UPDATE tenders SET status = 'awarded' WHERE id = ?
        ");
        $stmt->execute([$bid["tender_id"]]);

        $stmt = $pdo->prepare("
            UPDATE bids
            SET status = 'rejected'
            WHERE tender_id = ?
            AND id != ?
        ");
        $stmt->execute([$bid["tender_id"], $bidId]);
    }

    $message = $status === "accepted"
        ? "Congratulations! Your bid has been accepted."
        : "Your bid has been rejected.";

    $stmt = $pdo->prepare("
        INSERT INTO notifications (user_id, message)
        VALUES (?, ?)
    ");

    $stmt->execute([$bid["supplier_id"], $message]);

    logActivity($pdo, $user["id"], "Evaluated a bid");

    respond([
        "success" => true,
        "message" => "Bid " . $status . " successfully"
    ]);
}


/* NOTIFICATIONS */

if ($route === "notifications" && $method === "GET") {

    $user = currentUser($pdo);

    $stmt = $pdo->prepare("
        SELECT *
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
    ");

    $stmt->execute([$user["id"]]);

    respond($stmt->fetchAll());
}


/* ANALYTICS */

if ($route === "analytics" && $method === "GET") {

    $user = currentUser($pdo);
    requireRole($user, "admin");

    $suppliers = $pdo->query("
        SELECT COUNT(*) FROM users WHERE role = 'supplier'
    ")->fetchColumn();

    $tenders = $pdo->query("
        SELECT COUNT(*) FROM tenders
    ")->fetchColumn();

    $openTenders = $pdo->query("
        SELECT COUNT(*) FROM tenders WHERE status = 'open'
    ")->fetchColumn();

    $bids = $pdo->query("
        SELECT COUNT(*) FROM bids
    ")->fetchColumn();

    $approvedBids = $pdo->query("
        SELECT COUNT(*) FROM bids WHERE status = 'accepted'
    ")->fetchColumn();

    respond([
        "suppliers" => $suppliers,
        "tenders" => $tenders,
        "open_tenders" => $openTenders,
        "bids" => $bids,
        "approved_bids" => $approvedBids
    ]);
}


/* ROUTE NOT FOUND */

respond([
    "success" => false,
    "message" => "API route not found"
], 404);

?>