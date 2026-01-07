<?php
// 1. 啟動 Session 以維持登入狀態
session_start();

// 判斷是否登入，這會影響導覽列或其他互動功能
$isLoggedIn = isset($_SESSION['user_id']);
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
    <meta charset="UTF-8">
    <title>JapanGo｜日本入境海關注意事項</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="customs.css">
    <link rel="stylesheet" href="indexstyle.css">
    <style>
        /* 可以在此微調全端版專用的樣式 */
        .login-status-bar {
            text-align: right;
            padding: 5px 20px;
            background: #f4f4f4;
            font-size: 12px;
            color: #666;
        }
    </style>
</head>

<body>

<?php if ($isLoggedIn): ?>
    <div class="login-status-bar">
        👤 當前登入：<?php echo htmlspecialchars($_SESSION['real_name']); ?>
    </div>
<?php endif; ?>

<header>
    <h1>日本入境海關注意事項</h1>
    <p>出發前先了解，入境更順利</p>
</header>

<nav class="navbar">
    <ul>
        <li onclick="goTo('index.php')">首頁</li>
        <li onclick="goTo('customs.php')">入境注意</li>
        <li onclick="goTo('internal.php')">國內注意</li>
        <li onclick="goTo('Entryquiz.php')">入境 Q&A</li>
        <li onclick="goTo('quiz.php')">國內 Q&A</li>
        <li onclick="goTo('japanese.php')">日文學習</li>
    </ul>
</nav>

<div class="container">

    <div class="section">
        <h2>✈ 入境基本流程</h2>
        <div class="notice">抵達日本後，旅客需依序完成入境審查、行李領取與海關申報。</div>
        <div class="notice">建議事先填寫 <strong>Visit Japan Web</strong>，可加快通關速度。</div>
        
    </div>

    <div class="section">
        <h2>🚫 禁止攜帶物品</h2>
        <div class="notice">生鮮肉類、香腸、肉乾等肉製品禁止攜帶入境。</div>
        <div class="notice">違規攜帶可能面臨罰款或拒絕入境。</div>

        <details>
            <summary>查看詳細禁止物品</summary>
            <ul>
                <li>生肉、熟肉、肉乾、香腸</li>
                <li>植物、種子（未申報）</li>
                <li>毒品與違禁藥品</li>
            </ul>
        </details>
    </div>

    <div class="section">
        <h2>💰 免稅與申報規定</h2>
        <div class="notice">超過免稅額的香菸、酒類與現金需主動申報。</div>
        <div class="notice">未申報可能會被罰款或沒收物品。</div>

        <details>
            <summary>免稅範圍說明</summary>
            <ul>
                <li>香菸：最多 200 支</li>
                <li>酒類：3 瓶（760ml）</li>
                <li>現金：超過 100 萬日圓需申報</li>
            </ul>
        </details>
    </div>

    <div class="section">
        <h2>📌 小提醒</h2>
        <div class="notice">請誠實填寫申報資料，避免不必要的麻煩。</div>
        <div class="notice">不確定是否需要申報時，建議主動詢問海關人員。</div>
    </div>

</div>

<footer>
    © <?php echo date("Y"); ?> JapanGo｜日本旅遊全端專題
</footer>

<script>
    // 統一導航函式
    function goTo(p){ 
        location.href = p; 
    }
</script>

</body>
</html>