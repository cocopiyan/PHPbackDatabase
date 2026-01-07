// --- 全域變數 ---
let map, gMarker = null, gRouteLine = null;
let gRouteMarkers = []; // 存儲地圖上的數字標記
let gRoutePoints = [];  // 存儲行程清單 {pos, name}

// --- 1. 資料初始化 ---
// 讀取從 index.php 傳來的 window.dbEvents
let events = window.dbEvents && window.dbEvents.length > 0 ? window.dbEvents : [];

// --- 2. 初始化 Google Maps ---
async function initMap() {
    const savedData = localStorage.getItem("gRoutePoints");
    gRoutePoints = savedData ? JSON.parse(savedData) : [];

    const { Map } = await google.maps.importLibrary("maps");
    const { Autocomplete } = await google.maps.importLibrary("places");

    const center = { lat: 36.2048, lng: 138.2529 };
    map = new Map(document.getElementById("map"), {
        zoom: 5,
        center: center,
        mapId: "DEMO_MAP_ID", 
        mapTypeControl: false,
        streetViewControl: true
    });

    const input = document.getElementById("startPointInput");
    if (input) {
        const autocomplete = new Autocomplete(input, {
            componentRestrictions: { country: "jp" },
            fields: ["geometry", "name"]
        });

        autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (!place || !place.geometry) return;
            addStopToItinerary(place.geometry.location.lat(), place.geometry.location.lng(), "🏠 " + place.name);
            input.value = "";
        });
    }

    renderEvents();
    renderItineraryUI();
    drawGRoute();
    updateUI();
}

// 渲染活動小卡
function renderEvents() {
    const keyword = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const regionFilter = document.getElementById("regionFilter")?.value || "全部";
    
    const lists = { 
        "北海道": document.getElementById("hokkaido"), 
        "本州": document.getElementById("honshu"), 
        "九州四國": document.getElementById("kyushu") 
    };

    Object.values(lists).forEach(el => { if(el) el.innerHTML = ""; });

    events.filter(e => {
        const title = e.title || "";
        const location = e.location || "";
        const mText = title.toLowerCase().includes(keyword) || location.toLowerCase().includes(keyword);
        const mRegion = regionFilter === "全部" || e.region === regionFilter;
        return mText && mRegion;
    }).forEach(e => {
        const description = e.desc_text || e.desc || "";
        const card = `
            <div class="event-card" onclick="selectEvent(${e.lat},${e.lng},'${e.title}','${e.location}','${description}','${e.route}','${e.img}')">
                <div class="event-img" style="background-image:url('${e.img || 'imges/default.jpg'}')"></div>
                <div class="event-info"><h3>${e.title}</h3><p>📍 ${e.location}</p></div>
            </div>`;
        if (lists[e.region]) lists[e.region].innerHTML += card;
    });
}

// --- 3. UI 彈窗與互動 ---

window.toggleAuth = function(mode) {
    const loginSec = document.getElementById("loginSection");
    const regSec = document.getElementById("registerSection");
    if (!loginSec || !regSec) return;

    if (mode === 'reg') {
        loginSec.style.display = "none";
        regSec.style.display = "block";
    } else {
        loginSec.style.display = "block";
        regSec.style.display = "none";
    }
};

window.closeMemberLogin = function(event) {
    const modal = document.getElementById("memberLoginModal");
    if (!modal) return;
    if (event.target === modal || event.target.classList.contains('close-btn')) {
        modal.style.display = "none";
    }
};

window.openMemberLogin = function() {
    const modal = document.getElementById("memberLoginModal");
    if (modal) {
        modal.style.display = "flex";
        window.toggleAuth('login');
    }
};

window.closeModal = function(event) {
    const modal = document.getElementById("eventModal");
    if (!modal) return;
    if (event.target === modal || event.target.classList.contains('close-btn')) {
        modal.style.display = "none";
    }
};

// --- 4. 會員 API 功能 ---

window.memberRegister = async function() {
    const username = document.getElementById("regUser").value;
    const realName = document.getElementById("regRealName").value;
    const phone = document.getElementById("regPhone").value;
    const email = document.getElementById("regEmail").value;
    const pass = document.getElementById("regPass").value;
    const passConfirm = document.getElementById("regPassConfirm").value;

    if (!username || !pass || !realName) { alert("請填寫必填欄位！"); return; }
    if (pass !== passConfirm) { alert("兩次密碼輸入不一致！"); return; }

    const formData = new FormData();
    formData.append('username', username);
    formData.append('real_name', realName);
    formData.append('phone', phone);
    formData.append('email', email);
    formData.append('password', pass);

    try {
        const response = await fetch('api_register.php', { method: 'POST', body: formData });
        const result = await response.json();
        if(result.success) {
            alert("註冊成功！請重新登入");
            window.toggleAuth('login');
        } else {
            alert("註冊失敗：" + result.message);
        }
    } catch(e) { alert("伺服器連線失敗"); }
};

window.memberLogin = async function() {
    const user = document.getElementById("memberUser").value;
    const pass = document.getElementById("memberPass").value;

    const formData = new FormData();
    formData.append('username', user);
    formData.append('password', pass);

    try {
        const response = await fetch('api_login.php', { method: 'POST', body: formData });
        const result = await response.json();
        if(result.success) {
            alert("歡迎回來！");
            location.reload(); 
        } else {
            alert("帳號或密碼錯誤！");
        }
    } catch(e) { alert("伺服器連線失敗"); }
};

// --- 5. 行程規劃與「儲存到雲端」功能 ---

async function addStopToItinerary(lat, lng, name) {
    const pos = { lat: Number(lat), lng: Number(lng) };
    gRoutePoints.push({ pos, name });
    localStorage.setItem("gRoutePoints", JSON.stringify(gRoutePoints));
    renderItineraryUI();
    drawGRoute();
}

function renderItineraryUI() {
    const list = document.getElementById("itineraryList");
    const hint = document.getElementById("emptyHint");
    if (!list) return;
    if (hint) hint.style.display = gRoutePoints.length > 0 ? "none" : "block";

    list.innerHTML = gRoutePoints.map((p, index) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#f0f0f0; margin:5px 0; padding:8px; border-radius:5px; font-size:13px;">
            <span>${index + 1}. ${p.name}</span>
            <span onclick="removeStop(${index})" style="color:red; cursor:pointer; font-weight:bold;">✕</span>
        </div>
    `).join('');
}

async function drawGRoute() {
    if (gRouteLine) gRouteLine.setMap(null);
    gRouteMarkers.forEach(m => m.setMap(null));
    gRouteMarkers = [];

    const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker");

    gRoutePoints.forEach((p, index) => {
        const pin = new PinElement({ glyph: (index + 1).toString(), background: "#1e90ff", glyphColor: "white" });
        const m = new AdvancedMarkerElement({ position: p.pos, map: map, content: pin.element, title: p.name });
        gRouteMarkers.push(m);
    });

    if (gRoutePoints.length >= 2) {
        gRouteLine = new google.maps.Polyline({
            path: gRoutePoints.map(p => p.pos),
            strokeColor: "#1e90ff",
            strokeWeight: 4,
            map: map
        });
    }
}


// --- 儲存行程到雲端資料庫 ---
window.saveCustomerRecord = async function() {
    // 1. 檢查是否登入
    if (!window.isLoggedIn) {
        alert("請先登入會員，才能提交行程預約記錄！");
        window.openMemberLogin();
        return;
    }

    // 2. 檢查是否有行程點
    if (!gRoutePoints || gRoutePoints.length === 0) {
        alert("目前的行程清單是空的，請先加入景點後再儲存！");
        return;
    }

    // 3. 準備發送的資料
    const formData = new FormData();
    // 將行程陣列轉為 JSON 字串存入
    formData.append('itinerary', JSON.stringify(gRoutePoints));
    formData.append('total_stops', gRoutePoints.length);

    try {
        // 4. 發送請求到 PHP API
        const response = await fetch('api_save_record.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            alert("您的行程記錄已成功同步到雲端！管理員將會為您進行安排。");
            // 成功後可選擇清空當前規劃
            // clearItinerary(); 
        } else {
            alert("儲存失敗：" + result.message);
        }
    } catch (error) {
        console.error("儲存紀錄失敗:", error);
        alert("伺服器連線失敗，請檢查網路狀態。");
    }
};

// --- 歷史紀錄功能 (全端雲端版) ---

// 1. 開關歷史紀錄選單
window.toggleHistoryList = function() {
    const container = document.getElementById("historyContainer");
    if (!container) return;

    if (container.style.display === "none" || container.style.display === "") {
        container.style.display = "block";
        window.renderHistoryList(); // 打開時順便從資料庫刷新列表
    } else {
        container.style.display = "none";
    }
};

// 2. 獲取並渲染紀錄列表
window.renderHistoryList = async function() {
    const container = document.getElementById("historyContainer");
    if (!container) return;

    if (!window.isLoggedIn) {
        container.innerHTML = '<p style="font-size: 12px; color: #ff4d4d; text-align: center; padding: 10px;">請先登入會員</p>';
        return;
    }

    try {
        const response = await fetch('api_get_my_records.php');
        const result = await response.json();

        if (!result.success || result.data.length === 0) {
            container.innerHTML = '<p style="font-size: 12px; color: #999; text-align: center; padding: 10px;">尚無雲端紀錄</p>';
            return;
        }

        // 生成 HTML 列表
        let html = '<ul style="list-style: none; padding: 0; margin: 0; max-height: 250px; overflow-y: auto;">';
        result.data.forEach((record) => {
            html += `
                <li style="padding: 10px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; background: #fff;">
                    <div style="flex: 1; cursor: pointer;" onclick='viewHistoryDetail(${record.itinerary_json}, "${record.created_at}")'>
                        <div style="font-size: 12px; font-weight: bold; color: #333;">${record.created_at}</div>
                        <div style="font-size: 11px; color: #1e90ff;">📍 景點數: ${record.total_stops} (點擊載入)</div>
                    </div>
                </li>
            `;
        });
        html += '</ul>';
        container.innerHTML = html;

    } catch (e) {
        container.innerHTML = '<p style="font-size: 11px; color: red;">載入失敗</p>';
    }
};

// 3. 載入歷史紀錄到地圖
window.viewHistoryDetail = function(itineraryData, dateStr) {
    if (!itineraryData) return;

    // 將紀錄的行程覆蓋目前的規劃
    gRoutePoints = itineraryData;
    
    // 儲存到本地快取，防止重新整理消失
    localStorage.setItem("gRoutePoints", JSON.stringify(gRoutePoints));

    // 重新渲染 UI 與地圖
    renderItineraryUI();
    drawGRoute();

    alert("已載入 " + dateStr + " 的歷史行程到地圖中！");
    // 關閉選單
    document.getElementById("historyContainer").style.display = "none";
};

// --- 匯出行程文檔 ---
window.exportItinerary = function() {
    // 1. 檢查是否有資料
    if (!gRoutePoints || gRoutePoints.length === 0) {
        alert("目前的行程清單是空的，無法匯出！");
        return;
    }

    // 2. 建立文件內容
    let content = "JapanGo | 我的日本旅遊行程規劃\n";
    content += "====================================\n";
    content += `匯出日期：${new Date().toLocaleString()}\n`;
    content += `總計停留點：${gRoutePoints.length} 個\n\n`;

    gRoutePoints.forEach((p, index) => {
        content += `${index + 1}. ${p.name}\n`;
        content += `   座標：${p.pos.lat.toFixed(6)}, ${p.pos.lng.toFixed(6)}\n`;
        content += "------------------------------------\n";
    });

    content += "\n祝您旅途愉快！ - JapanGo 團隊";

    // 3. 建立 Blob 物件 (文字檔案)
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    // 4. 建立隱藏的下載連結並點擊它
    const link = document.createElement("a");
    link.href = url;
    link.download = `JapanGo_Itinerary_${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();

    // 5. 釋放記憶體
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

function updateUI() {
    const userBox = document.getElementById("userInfoBox");
    if (userBox) userBox.style.display = window.isLoggedIn ? "block" : "none";
}

function memberLogout() {
    location.href = 'logout.php';
}

function openRoutePlanner() {
    if (!window.isLoggedIn) {
        alert("請先登入會員！");
        window.openMemberLogin();
        return;
    }
    document.getElementById("sideRoutePanel").classList.add("active");
}

function closeRoutePlanner() {
    document.getElementById("sideRoutePanel").classList.remove("active");
}

function goTo(p) {
    location.href = p.replace('.html', '.php');
}

function removeStop(index) {
    gRoutePoints.splice(index, 1);
    localStorage.setItem("gRoutePoints", JSON.stringify(gRoutePoints));
    renderItineraryUI();
    drawGRoute();
}

function clearItinerary() {
    if (!confirm("確定要清空行程嗎？")) return;
    gRoutePoints = [];
    localStorage.removeItem("gRoutePoints");
    renderItineraryUI();
    drawGRoute();
}

async function selectEvent(lat, lng, title, loc, desc, route, img) {
    const pos = { lat: Number(lat), lng: Number(lng) };
    map.setCenter(pos);
    map.setZoom(15);

    const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
    if (gMarker) gMarker.setMap(null);
    gMarker = new AdvancedMarkerElement({ map: map, position: pos, title: title });

    document.getElementById("modalImg").src = img;
    document.getElementById("modalTitle").innerText = title;
    document.getElementById("modalLocation").innerText = "📍 " + loc;
    document.getElementById("modalDesc").innerText = desc;
    document.getElementById("modalRoute").innerHTML = `
        <p>🚶 推薦路線：${route}</p>
        <button onclick="addStopToItinerary(${lat}, ${lng}, '${title}')" style="background:#4caf50; color:white; border:none; padding:10px; border-radius:5px; cursor:pointer; width:100%; margin-top:10px;">
            ➕ 加入我的行程清單
        </button>
    `;
    document.getElementById("eventModal").style.display = "flex";
}

// 切換管理者登入小框框的顯示與隱藏
window.openLogin = function() {
    const loginBox = document.getElementById("loginBox");
    if (loginBox) {
        // 如果目前是隱藏的，就顯示；如果是顯示的，就隱藏
        if (loginBox.style.display === "none" || loginBox.style.display === "") {
            loginBox.style.display = "block";
        } else {
            loginBox.style.display = "none";
        }
    } else {
        console.error("找不到 ID 為 'loginBox' 的元素，請檢查 index.php 中的 HTML 結構。");
    }
};
// 管理者登入函式 (對應管理者登入小框框的送出按鈕)
window.login = function() {
    const adminUser = document.getElementById("adminUser").value;
    const adminPass = document.getElementById("adminPass").value;

    // 這裡可以根據你的需求修改帳號密碼
    if (adminUser === "admin" && adminPass === "1234") {
        // 存入 localStorage 代表管理者權限已開啟
        localStorage.setItem("admin", "true");
        alert("管理員登入成功，正在前往管理頁面...");
        window.location.href = "admin.php";
    } else {
        alert("管理者帳號或密碼錯誤！");
    }
};