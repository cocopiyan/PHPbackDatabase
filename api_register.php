<?php
header('Content-Type: application/json');
session_start();

// 引用你的連線設定 (建議抽出來成 db.php，這裡先直接寫)
$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307);
mysqli_set_charset($conn, "utf8mb4");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user = $_POST['username'];
    $name = $_POST['real_name'];
    $phone = $_POST['phone'];
    $email = $_POST['email'];
    // 使用 password_hash 進行安全加密
    $pass = password_hash($_POST['password'], PASSWORD_DEFAULT);

    // 檢查帳號是否存在
    $checkSql = "SELECT id FROM users WHERE username = ?";
    $stmt = mysqli_prepare($conn, $checkSql);
    mysqli_stmt_bind_param($stmt, "s", $user);
    mysqli_stmt_execute($stmt);
    if (mysqli_stmt_get_result($stmt)->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "帳號已存在"]);
        exit;
    }

    // 插入新會員
    $sql = "INSERT INTO users (username, real_name, phone, email, password) VALUES (?, ?, ?, ?, ?)";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "sssss", $user, $name, $phone, $email, $pass);

    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => "註冊失敗"]);
    }
}
?>