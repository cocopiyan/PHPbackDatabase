<?php
header('Content-Type: application/json');
session_start();

// 建議加上管理員權限檢查
$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307);

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    $sql = "DELETE FROM customer_records WHERE id = ?";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $id);
    
    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => "刪除失敗"]);
    }
}
exit;