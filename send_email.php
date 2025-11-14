<?php
header("Content-Type: application/json");

// Read JSON input
$data = json_decode(file_get_contents("php://input"), true);

$message = $data["message"] ?? "";
$target = $data["target"] ?? "all";
$class = $data["className"] ?? "";
$board = $data["boardName"] ?? "";

// Basic validation
if (!$message) {
  echo json_encode(["success" => false, "error" => "Message missing"]);
  exit;
}

// Set email parameters
$to = "students@learnixs.com"; // or dynamically select based on $target/$class/$board
$subject = "📢 New Notification from Learnixs";
$body = "Dear Student,\n\n$message\n\nClass: $class\nBoard: $board\n\nLearnixs Team";
$headers = "From: no-reply@learnixs.com";

// Send email
if (mail($to, $subject, $body, $headers)) {
  echo json_encode(["success" => true]);
} else {
  echo json_encode(["success" => false, "error" => "Mail send failed"]);
}
?>
