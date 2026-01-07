<?php
// 1. 設定標頭為 JSON 格式並指定編碼
header('Content-Type: application/json; charset=utf-8');

// 2. 啟動 Session
session_start();

// 3. 檢查使用者是否登入
if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        "success" => false, 
        "message" => "未登入會員，無法取得歷史紀錄"
    ]);
    exit;
}

// 4. 連接資料庫 (請確認 Port 是 3306 還是 3307)
$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307);

if (!$conn) {
    echo json_encode([
        "success" => false, 
        "message" => "資料庫連線失敗: " . mysqli_connect_error()
    ]);
    exit;
}

// 5. 設定資料庫編碼
mysqli_set_charset($conn, "utf8mb4");

// 6. 取得當前登入使用者的 ID
$user_id = $_SESSION['user_id'];

// 7. 準備 SQL 指令：只抓取該使用者的紀錄，並按時間由新到舊排序
$sql = "SELECT id, itinerary_json, total_stops, created_at FROM customer_records WHERE user_id = ? ORDER BY created_at DESC";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$records = [];

// 8. 跑迴圈將每一筆紀錄放入陣列
while ($row = mysqli_fetch_assoc($result)) {
    // 這裡我們直接傳回原始的 JSON 字串，前端 JS 會再用 JSON.parse 處理
    $records[] = $row;
}

// 9. 回傳成功的 JSON 結果
echo json_encode([
    "success" => true, 
    "data" => $records
], JSON_UNESCAPED_UNICODE);

// 10. 關閉連線
mysqli_stmt_close($stmt);
mysqli_close($conn);
?>