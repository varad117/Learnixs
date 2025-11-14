<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$servername = "localhost";
$username = "u833576754_v";
$password = "Varad.ve1223";
$dbname = "u833576754_V";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(["error" => "Connection failed: " . $conn->connect_error]);
    exit;
}

// Detect method
$method = $_SERVER['REQUEST_METHOD'];

// 🟦 GET — fetch notifications (your existing logic)
if ($method === 'GET') {
    $class = $_GET['class'] ?? '';
    $board = $_GET['board'] ?? '';

    if ($class && $board) {
        $stmt = $conn->prepare("
            SELECT * FROM notifications 
            WHERE (class = ? AND board = ?)
               OR (class = 'all' AND board = ?)
               OR (class = ? AND board = 'all')
               OR (class = 'all' AND board = 'all')
            ORDER BY id DESC
        ");
        $stmt->bind_param("ssss", $class, $board, $board, $class);
    } else {
        $stmt = $conn->prepare("SELECT * FROM notifications ORDER BY id DESC");
    }

    $stmt->execute();
    $res = $stmt->get_result();

    $notifications = [];
    while ($row = $res->fetch_assoc()) {
        $notifications[] = [
            "id" => $row["id"],
            "message" => $row["message"],
            "className" => $row["class"],
            "boardName" => $row["board"],
            "created_at" => $row["created_at"] ?? null
        ];
    }

    echo json_encode($notifications, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    $stmt->close();
}

// 🟨 POST — receive contact messages
elseif ($method === 'POST') {
    $name    = $_POST['name'] ?? '';
    $email   = $_POST['email'] ?? '';
    $message = $_POST['message'] ?? '';

    if ($name && $email && $message) {
        // Make sure you created a `messages` table in your DB
        $stmt = $conn->prepare("INSERT INTO messages (name, email, message, created_at) VALUES (?, ?, ?, NOW())");
        $stmt->bind_param("sss", $name, $email, $message);
        
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Message saved successfully!"]);
        } else {
            echo json_encode(["success" => false, "error" => $conn->error]);
        }
        $stmt->close();
    } else {
        echo json_encode(["success" => false, "error" => "Missing required fields."]);
    }
}

$conn->close();
?>
