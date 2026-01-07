<?php
header('Content-Type: application/json');
session_start();

// 檢查是否登入
if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "請先登入會員"]);
    exit;
}

$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307); // 注意 Port
$user_id = $_SESSION['user_id'];
$user_name = $_SESSION['real_name'];
$itinerary = $_POST['itinerary']; 
$stops = $_POST['total_stops'];

$sql = "INSERT INTO customer_records (user_id, user_name, itinerary_json, total_stops) VALUES (?, ?, ?, ?)";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "issi", $user_id, $user_name, $itinerary, $stops);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "message" => "資料庫儲存失敗"]);
}
?>