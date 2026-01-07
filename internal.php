<?php
// 啟動 Session
session_start();

// 判斷登入狀態
$isLoggedIn = isset($_SESSION['user_id']);
$userName = $isLoggedIn ? $_SESSION['real_name'] : '';
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <title>JapanGo｜日本國內旅遊注意事項</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="indexstyle.css">
  <link rel="stylesheet" href="internal.css">
  <style>
      /* 登入狀態條樣式 */
      .user-status {
          background: #fdfdfd;
          padding: 8px 20px;
          text-align: right;
          font-size: 13px;
          border-bottom: 1px solid #eee;
          color: #555;
      }
  </style>
</head>

<body>

<?php if ($isLoggedIn): ?>
    <div class="user-status">
        👋 您好，<?php echo htmlspecialchars($userName); ?>！享受您的日本之旅。
    </div>
<?php endif; ?>

<header>
  <h1>日本國內旅遊注意事項</h1>
  <p>了解文化與規則，旅程更安心</p>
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

  <div class="card">
    <h2>🚆 大眾交通禮儀</h2>
    <div class="note">搭乘電車與公車時請保持安靜。</div>
    <div class="note">手機請設定靜音模式（マナーモード）。</div>
    <div class="note">博愛座請禮讓給需要的人。</div>
  </div>

  <div class="card">
    <h2>🍴 餐廳與用餐文化</h2>
    <div class="note">多數餐廳不接受邊走邊吃。</div>
    <div class="note">用餐結束後，餐具通常放回原位即可。</div>
    <div class="note">給小費不是日本文化。</div>
  </div>

  <div class="card">
    <h2>♻ 垃圾分類</h2>
    <div class="note">街上垃圾桶較少，需自行帶走。</div>
    <div class="note">請依照可燃、不可燃分類丟棄。</div>
    
  </div>

  <div class="card">
    <h2>📵 拍照與隱私</h2>
    <div class="note">勿拍攝陌生人臉部或私有場所。</div>
    <div class="note">部分神社與商店禁止拍照。</div>
  </div>

</div>

<footer>
  © <?php echo date("Y"); ?> JapanGo｜日本旅遊全端專題
</footer>

<script>
  function goTo(page) {
    window.location.href = page;
}
</script>
</body>
</html>