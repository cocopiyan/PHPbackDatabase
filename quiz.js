// 統一導航函式
function goTo(page) {
    // 確保連結導向 PHP 檔案
    const target = page.replace('.html', '.php');
    window.location.href = target;
}

const quiz = [
    {
        q: "在日本電車上，哪個行為是正確的？",
        c: ["大聲講電話", "吃便當", "將手機設為靜音"],
        a: 2
    },
    {
        q: "在日本餐廳用餐後，是否需要給小費？",
        c: ["一定要給", "看心情", "不需要"],
        a: 2
    },
    {
        q: "日本街道垃圾桶較少，垃圾應該？",
        c: ["隨地丟棄", "帶回家丟", "交給店員"],
        a: 1
    }
];

let index = 0;
let isAnswering = false; // 新增：狀態鎖，防止快速連續點擊

function loadQuiz() {
    isAnswering = false; // 重置狀態鎖
    document.getElementById("result").innerText = "";
    document.getElementById("question").innerText = quiz[index].q;
    const choicesDiv = document.getElementById("choices");
    choicesDiv.innerHTML = "";

    quiz[index].c.forEach((text, i) => {
        const btn = document.createElement("button");
        btn.innerText = text;
        btn.onclick = () => checkAnswer(i);
        choicesDiv.appendChild(btn);
    });
}

function checkAnswer(choice) {
    if (isAnswering) return; // 如果正在顯示結果中，則不處理點擊
    isAnswering = true;

    const result = document.getElementById("result");
    if (choice === quiz[index].a) {
        result.innerText = "✅ 答對了！";
        result.style.color = "#2ecc71";
    } else {
        result.innerText = "❌ 答錯了，再想想看～";
        result.style.color = "#e74c3c";
    }

    setTimeout(() => {
        // 如果是最後一題，可以選擇循環或停止，這裡維持你的循環邏輯
        index = (index + 1) % quiz.length;
        loadQuiz();
    }, 1200);
}

// 初始化
loadQuiz();