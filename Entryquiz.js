const quizData = [
    {
        q: "入境日本時，下列哪一項需要申報？",
        options: ["個人衣物", "超過免稅額的香菸", "手機", "相機"],
        answer: 1
    },
    {
        q: "入境日本時，肉類食品可以攜帶嗎？",
        options: ["可以", "不可以", "只限熟食", "只限少量"],
        answer: 1
    },
    {
        q: "Visit Japan Web 的主要用途是？",
        options: ["訂飯店", "填寫入境資料", "買車票", "查天氣"],
        answer: 1
    }
];

let current = 0;
let score = 0;

const questionEl = document.getElementById("question");
const buttons = document.querySelectorAll(".options button");
const resultEl = document.getElementById("result");
const scoreEl = document.getElementById("score");

function loadQuestion() {
    const data = quizData[current];
    questionEl.textContent = data.q;
    buttons.forEach((btn, index) => {
        btn.textContent = data.options[index];
    });
    resultEl.textContent = "";
    scoreEl.textContent = `目前分數：${score}`;
}

function answer(choice) {
    // 防止重複點擊
    if (resultEl.textContent !== "") return;

    if (choice === quizData[current].answer) {
        resultEl.textContent = "✅ 答對了！";
        resultEl.style.color = "#2ecc71";
        score++;
    } else {
        resultEl.textContent = "❌ 答錯囉！";
        resultEl.style.color = "#e74c3c";
    }

    current++;
    if (current < quizData.length) {
        setTimeout(loadQuestion, 800);
    } else {
        setTimeout(finishQuiz, 800);
    }
}

// 測驗完成處理
async function finishQuiz() {
    questionEl.textContent = "🎉 問答完成！";
    document.querySelector(".options").style.display = "none";
    resultEl.textContent = `你的總分是 ${score} / ${quizData.length}`;
    scoreEl.style.display = "none";

    // 【全端擴充】如果使用者已登入，將分數傳送到伺服器
    // 這裡我們先預留介面，你可以決定是否要實作
    /*
    const formData = new FormData();
    formData.append('score', score);
    formData.append('category', 'entry');
    
    fetch('api_save_score.php', {
        method: 'POST',
        body: formData
    });
    */
}

// 統一導航函式 (確保對應 PHP)
function goTo(p){ 
    // 將 .html 自動轉為 .php (預防萬一 JS 裡寫死)
    const target = p.replace('.html', '.php');
    location.href = target; 
}

loadQuestion();