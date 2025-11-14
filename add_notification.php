<?php
// ✅ Debug (remove in production)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// ✅ Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// ✅ Handle preflight (CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

// ✅ Database connection
$servername = "localhost";
$username = "u833576754_v";
$password = "Varad.ve1223";
$dbname = "u833576754_V";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
  echo json_encode(["success" => false, "error" => "Database connection failed: " . $conn->connect_error]);
  exit;
}

// ✅ Read JSON or POST input
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) {
  $input = $_POST; // fallback for form-data
}

// ✅ Extract and sanitize
$message   = trim($input['message'] ?? '');
$className = trim($input['className'] ?? 'all');
$boardName = trim($input['boardName'] ?? 'all');
$email     = trim($input['email'] ?? '');
$target    = trim($input['target'] ?? 'all');

if (empty($message)) {
  echo json_encode(["success" => false, "error" => "Message is required"]);
  exit;
}

// ✅ Insert notification into DB
$stmt = $conn->prepare("INSERT INTO notifications (message, class, board, email, target) VALUES (?, ?, ?, ?, ?)");
if (!$stmt) {
  echo json_encode(["success" => false, "error" => "Prepare failed: " . $conn->error]);
  exit;
}

$stmt->bind_param("sssss", $message, $className, $boardName, $email, $target);
$ok = $stmt->execute();

$stmt->close();
$conn->close();

echo json_encode([
  "success" => $ok,
  "message" => $ok ? "✅ Notification saved successfully" : "❌ Failed to save notification"
]);
?>
