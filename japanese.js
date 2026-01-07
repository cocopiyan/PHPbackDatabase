const phrases = [
    { jp: "こんにちは", romaji: "Konnichiwa", zh: "你好 / 午安", type: "greet" },
    { jp: "おはようございます", romaji: "Ohayou gozaimasu", zh: "早安", type: "greet" },
    { jp: "ありがとうございます", romaji: "Arigatou gozaimasu", zh: "謝謝", type: "greet" },
    { jp: "いくらですか？", romaji: "Ikura desu ka?", zh: "這個多少錢？", type: "shop" },
    { jp: "これください", romaji: "Kore kudasai", zh: "我要這個", type: "shop" },
    { jp: "カード使えますか？", romaji: "Kaado tsukaemasu ka?", zh: "可以刷卡嗎？", type: "shop" }
];

// 初始化顯示
function displayPhrases(filter = 'all') {
    const container = document.getElementById("jp-list");
    if (!container) return;

    let html = "";
    const filtered = filter === 'all' ? phrases : phrases.filter(p => p.type === filter);

    filtered.forEach(p => {
        html += `
            <div class="phrase-item">
                <div class="jp-text">${p.jp}</div>
                <div class="romaji-text">${p.romaji}</div>
                <div class="zh-text">${p.zh}</div>
            </div>
        `;
    });

    container.innerHTML = html || "<p style='text-align:center; padding:20px; color:#999;'>暫無內容</p>";
}

// 過濾器按鈕功能
function filterType(type) {
    displayPhrases(type);

    const buttons = document.querySelectorAll('.jp-filters button');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // 使用 event.currentTarget 確保抓到按鈕本人
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

// 導覽列跳轉 (全端版關鍵：將 .html 轉為 .php)
function goTo(page) {
    const target = page.replace('.html', '.php');
    window.location.href = target;
}

// 頁面載入完成後立刻執行
window.addEventListener('DOMContentLoaded', () => {
    displayPhrases('all');
});