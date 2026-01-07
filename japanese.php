<?php
// 1. 啟動 Session
session_start();

// 2. 判斷登入狀態（如果需要的話，可以在這裡決定顯示哪些內容）
$isLoggedIn = isset($_SESSION['user_id']);
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
    <meta charset="UTF-8">
    <title>日文學習｜JapanGo</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="indexstyle.css">
    <link rel="stylesheet" href="japanese.css">
</head>

<body>

<header>
    <h1>日文學習</h1>
    <p>日本旅遊常用日語</p>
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
    <div class="jp-filters">
        <button onclick="filterType('all')" class="active">全部</button>
        <button onclick="filterType('greet')">招呼語</button>
        <button onclick="filterType('shop')">購物 / 問價</button>
    </div>

    <div id="jp-list"></div>
</div>

<footer>
    © <?php echo date("Y"); ?> JapanGo｜日本旅遊全端專題
</footer>

<script src="japanese.js"></script>
<script>
    // 統一導航函式
    function goTo(page) {
        const target = page.replace('.html', '.php');
        window.location.href = target;
    }
</script>

</body>
</html>