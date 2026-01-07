<?php
// 1. 啟動 Session
session_start();

// 2. 判斷登入狀態
$isLoggedIn = isset($_SESSION['user_id']);
$userName = $isLoggedIn ? $_SESSION['real_name'] : '';
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <title>JapanGo｜日本國內 Q&A</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="quiz.css">
  <link rel="stylesheet" href="indexstyle.css">
  <style>
      /* 會員專屬的小提示 */
      .member-hint {
          background: #eef7ff;
          color: #007bff;
          text-align: center;
          padding: 8px;
          font-size: 14px;
          font-weight: bold;
      }
  </style>
</head>

<body>

<?php if ($isLoggedIn): ?>
    <div class="member-hint">
        💡 <?php echo htmlspecialchars($userName); ?>，準備好挑戰日本文化知識了嗎？
    </div>
<?php endif; ?>

<header>
  <h1>日本國內旅遊 Q&A</h1>
  <p>測試你對日本生活文化的了解</p>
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

<div class="quiz-box">
  <h2 id="question"></h2>
  <div id="choices"></div>
  <div class="result" id="result"></div>
</div>

<footer>
  © <?php echo date("Y"); ?> JapanGo｜日本旅遊全端專題
</footer>

<script src="quiz.js"></script>
<script>
    // 導航函式
    function goTo(page) {
        // 防止 JS 裡面的舊連結生效，統一導向 PHP
        const target = page.replace('.html', '.php');
        window.location.href = target;
    }
</script>

</body>
</html>