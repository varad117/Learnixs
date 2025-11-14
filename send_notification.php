<?php
$servername = "localhost";
$username = "u833576754_v";
$password = "Varad.ve1223";
$dbname = "u833576754_V";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) die("Connection failed: " . $conn->connect_error);

$admin_password = "Varad.ve1223"; // change to secure pass

if ($_POST['admin_pass'] !== $admin_password) {
  die("Unauthorized access!");
}

$title = $_POST['title'];
$message = $_POST['message'];
$class = $_POST['class'];
$board = $_POST['board'];

if (!empty($title) && !empty($message)) {
  $stmt = $conn->prepare("INSERT INTO notifications (title, message, class, board) VALUES (?, ?, ?, ?)");
  $stmt->bind_param("ssss", $title, $message, $class, $board);
  $stmt->execute();
  echo "✅ Notification sent successfully!";
  $stmt->close();
} else {
  echo "⚠️ Please enter all fields.";
}

$conn->close();
?>
