<?php
session_start();

// 1. 安全檢查：如果沒登入管理員身分，就踢回首頁 (假設管理員登入會設定 $_SESSION['admin_login'])
// 暫時註解掉，方便你開發測試，之後建議開啟
/*
if (!isset($_SESSION['admin_login']) || $_SESSION['admin_login'] !== true) {
    header("Location: index.php");
    exit;
}
*/

// 2. 資料庫連線設定
$host = "localhost";
$user = "root";
$password = "";
$dbname = "JapanGo";
$port = 3307; // 確認你的 Port 是否為 3307

$conn = mysqli_connect($host, $user, $password, $dbname, $port);
if (!$conn) {
    die("資料庫連線失敗：" . mysqli_connect_error());
}
mysqli_set_charset($conn, "utf8mb4");

// 3. 抓取會員名單
$userSql = "SELECT username, real_name, phone, email FROM users";
$userResult = mysqli_query($conn, $userSql);
$db_users = [];
while ($row = mysqli_fetch_assoc($userResult)) { $db_users[] = $row; }

// 4. 抓取景點活動
$eventSql = "SELECT * FROM events ORDER BY region";
$eventResult = mysqli_query($conn, $eventSql);
$db_events = [];
while ($row = mysqli_fetch_assoc($eventResult)) { $db_events[] = $row; }

// 5. 【修正重點】從資料庫抓取行程預約紀錄
$recordSql = "SELECT * FROM customer_records ORDER BY created_at DESC";
$recordResult = mysqli_query($conn, $recordSql);
$db_records = [];

if ($recordResult) {
    while ($row = mysqli_fetch_assoc($recordResult)) { 
        $db_records[] = $row; 
    }
}
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
    <meta charset="UTF-8">
    <title>JapanGo 管理系統 - PHP 全端版</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="indexstyle.css">
    <link rel="stylesheet" href="admin.css">
    <style>
        #adminMap { height: 300px; width: 100%; margin-bottom: 15px; border-radius: 8px; border: 1px solid #ddd; }
        .delete-link { color: red; cursor: pointer; text-decoration: underline; font-size: 14px; }
    </style>
</head>
<body>

<div class="admin-container">
    <button class="logout-btn" onclick="location.href='logout.php'">登出管理系統</button>
    <h1>JapanGo 後台管理中心</h1>

    <div class="tab-group">
        <div class="tab active" onclick="switchTab('eventTab')">景點活動管理</div>
        <div class="tab" onclick="switchTab('memberTab')">註冊會員名單</div>
        <div class="tab" onclick="switchTab('recordTab')">行程預約管理</div>
    </div>

    <div id="eventTabContent">
        <div id="adminMap"></div>
        <p style="color: #666; font-size: 14px;">💡 提示：在地圖上點擊可自動獲取經緯度</p>
        
        <div class="form-grid">
            <div class="form-group"><label>活動名稱</label><input type="text" id="evTitle"></div>
            <div class="form-group">
                <label>所屬地區</label>
                <select id="evRegion">
                    <option value="北海道">北海道</option>
                    <option value="本州">本州</option>
                    <option value="九州四國">九州・四國</option>
                </select>
            </div>
            <div class="form-group"><label>詳細地點 (📍文字)</label><input type="text" id="evLocation"></div>
            <div class="form-group"><label>圖片路徑 (imges/xxx.jpg)</label><input type="text" id="evImg"></div>
            <div class="form-group"><label>緯度 (Lat)</label><input type="text" id="evLat" readonly></div>
            <div class="form-group"><label>經度 (Lng)</label><input type="text" id="evLng" readonly></div>
        </div>
        <div class="form-group" style="margin-bottom: 20px;">
            <label>活動描述</label>
            <textarea id="evDesc" rows="3"></textarea>
        </div>

        <div class="btn-group">
            <button class="save-btn" onclick="addEvent()">新增活動景點</button>
            <button class="clear-btn" onclick="clearForm()">清空欄位</button>
        </div>

        <table>
            <thead>
                <tr>
                    <th>地區</th><th>活動名稱</th><th>座標</th><th>操作</th>
                </tr>
            </thead>
            <tbody id="eventTableBody">
                </tbody>
        </table>
    </div>

    <div id="memberTabContent" style="display:none;">
        <h3>👥 註冊會員總覽</h3>
        <table>
            <thead>
                <tr>
                    <th>帳號</th><th>姓名</th><th>電話</th><th>Email</th><th>操作</th>
                </tr>
            </thead>
            <tbody id="memberTableBody"></tbody>
        </table>
    </div>

    <div id="recordTabContent" style="display:none;">
        <h3>📋 使用者行程預約紀錄</h3>
        <table>
            <thead>
                <tr>
                    <th>提交時間</th><th>使用者</th><th>景點數</th><th>詳細行程</th><th>操作</th>
                </tr>
            </thead>
            <tbody id="recordTableBody"></tbody>
        </table>
    </div>
</div>



<script>
    window.dbEvents = <?php echo json_encode($db_events); ?>;
    window.dbUsers = <?php echo json_encode($db_users); ?>;
    window.dbRecords = <?php echo json_encode($db_records); ?>;
</script>

<script src="admin.js"></script>

<script 
    async 
    src="https://maps.googleapis.com/maps/api/js?key=AIzaSyAlfgWwpnHQVHsUmktq5s511cDVHvZcz10&libraries=places&callback=initAdminMap&loading=async">
</script>

</body>
</html>