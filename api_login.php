<?php
header('Content-Type: application/json');
session_start();

$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307);
mysqli_set_charset($conn, "utf8mb4");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user = $_POST['username'];
    $pass = $_POST['password'];

    $sql = "SELECT * FROM users WHERE username = ?";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "s", $user);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $userData = mysqli_fetch_assoc($result);

    // 驗證帳號存在且密碼正確
    if ($userData && password_verify($pass, $userData['password'])) {
        // 設定 Session 變數
        $_SESSION['user_id'] = $userData['id'];
        $_SESSION['user_name'] = $userData['username'];
        $_SESSION['real_name'] = $userData['real_name'];
        
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => "帳號或密碼錯誤"]);
    }
}
?>