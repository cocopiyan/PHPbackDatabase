<?php
// 1. 啟動 Session
session_start();

// 2. 判斷登入狀態（可選擇是否要顯示歡迎文字）
$isLoggedIn = isset($_SESSION['user_id']);
$userName = $isLoggedIn ? $_SESSION['real_name'] : '';
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <title>JapanGo｜日本入境海關 Q&A</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="Entryquiz.css">
  <link rel="stylesheet" href="indexstyle.css">
  <style>
      /* 測驗頁面專用小標示 */
      .quiz-user-info {
          text-align: center;
          padding: 10px;
          background: #fdf2f2;
          color: #d9534f;
          font-weight: bold;
          font-size: 14px;
      }
  </style>
</head>

<body>

<?php if ($isLoggedIn): ?>
    <div class="quiz-user-info">
        🎮 加油，<?php echo htmlspecialchars($userName); ?>！挑戰看看你能拿幾分？
    </div>
<?php endif; ?>

<header>
  <h1>日本入境海關 Q&A</h1>
  <p>出海關前一定要知道的小知識</p>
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
  <div class="quiz-box">
    <div class="question" id="question"></div>

    <div class="options">
      <button onclick="answer(0)"></button>
      <button onclick="answer(1)"></button>
      <button onclick="answer(2)"></button>
      <button onclick="answer(3)"></button>
    </div>

    <div class="result" id="result"></div>
    <div class="score" id="score"></div>
  </div>
</div>

<footer>
  © <?php echo date("Y"); ?> JapanGo｜日本旅遊全端專題
</footer>

<script src="Entryquiz.js"></script>
<script>
    // 導航函式
    function goTo(page) {
        window.location.href = page;
    }
</script>

</body>
</html>