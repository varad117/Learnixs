<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

// Database connection
$servername = "localhost";
$username = "u833576754_v"; // your DB username
$password = "Varad.ve1223"; // your DB password
$dbname = "u833576754_V"; // your DB name

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
  http_response_code(500);
  echo json_encode(["error" => "Database connection failed"]);
  exit;
}

// Get filters
$className = isset($_GET['className']) ? $_GET['className'] : '';
$boardName = isset($_GET['boardName']) ? $_GET['boardName'] : '';

$sql = "SELECT id, title, message, className, boardName, created_at 
        FROM notifications 
        WHERE (className = ? OR className = 'all') 
        AND (boardName = ? OR boardName = 'all')
        ORDER BY id DESC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ss", $className, $boardName);
$stmt->execute();
$result = $stmt->get_result();

$notifications = [];
while ($row = $result->fetch_assoc()) {
  $notifications[] = $row;
}

echo json_encode($notifications);
$stmt->close();
$conn->close();
?>
