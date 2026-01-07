// --- 安全檢查：與 PHP Session 同步 ---
if (typeof window.dbEvents === 'undefined') {
    alert("連線異常或權限不足，請重新登入！");
    location.href = "index.php";
}

let adminMap;
let adminMarker;

// --- 1. 初始化管理員地圖 ---
function initAdminMap() {
    adminMap = new google.maps.Map(document.getElementById("adminMap"), {
        center: { lat: 36.2048, lng: 138.2529 },
        zoom: 5,
    });

    adminMap.addListener("click", (e) => {
        const lat = e.latLng.lat().toFixed(6);
        const lng = e.latLng.lng().toFixed(6);
        document.getElementById("evLat").value = lat;
        document.getElementById("evLng").value = lng;

        if (adminMarker) adminMarker.setMap(null);
        adminMarker = new google.maps.Marker({
            position: e.latLng,
            map: adminMap,
            animation: google.maps.Animation.DROP
        });
    });

    renderAdminEvents(window.dbEvents);
    renderMemberList(window.dbUsers);
}

// --- 2. 切換標籤頁 ---
window.switchTab = function(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    if (event) event.currentTarget.classList.add('active');
    
    document.getElementById('eventTabContent').style.display = 'none';
    document.getElementById('memberTabContent').style.display = 'none';
    document.getElementById('recordTabContent').style.display = 'none';

    if (tabName === 'eventTab') {
        document.getElementById('eventTabContent').style.display = 'block';
    } else if (tabName === 'memberTab') {
        document.getElementById('memberTabContent').style.display = 'block';
    } else if (tabName === 'recordTab') {
        document.getElementById('recordTabContent').style.display = 'block';
        renderCustomerRecords(); // 修復報錯點
    }
}

// --- 3. 景點管理 (新增與刪除) ---

window.addEvent = async function() {
    const title = document.getElementById("evTitle").value;
    const region = document.getElementById("evRegion").value;
    const locationName = document.getElementById("evLocation").value;
    const lat = document.getElementById("evLat").value;
    const lng = document.getElementById("evLng").value;
    const desc = document.getElementById("evDesc").value;
    const img = document.getElementById("evImg").value;

    if (!title || !lat || !lng) { alert("請填寫活動名稱並在地圖上選取位置！"); return; }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('region', region);
    formData.append('location', locationName);
    formData.append('lat', lat);
    formData.append('lng', lng);
    formData.append('desc_text', desc);
    formData.append('img', img);

    try {
        const response = await fetch('api_add_event.php', { method: 'POST', body: formData });
        const result = await response.json();
        if (result.success) {
            alert("景點新增成功！");
            location.reload(); 
        } else {
            alert("新增失敗：" + result.message);
        }
    } catch (e) { alert("API 連線失敗，請檢查 api_add_event.php"); }
}

function renderAdminEvents(events) {
    const tbody = document.getElementById("eventTableBody");
    if (!tbody) return;
    tbody.innerHTML = events.map((e) => `
        <tr>
            <td>${e.region}</td>
            <td>${e.title}</td>
            <td>${e.lat}, ${e.lng}</td>
            <td><span class="delete-link" onclick="deleteEvent(${e.id})">刪除</span></td>
        </tr>
    `).join('');
}

window.deleteEvent = async function(eventId) {
    if (!confirm("確定要刪除此景點嗎？")) return;
    try {
        const response = await fetch(`api_delete_event.php?id=${eventId}`);
        const result = await response.json();
        if (result.success) location.reload();
    } catch (e) { alert("刪除失敗"); }
}

// 刪除行程預約紀錄
window.deleteRecord = async function(id) {
    if (!confirm("確定要刪除這筆行程預約紀錄嗎？")) return;

    try {
        const response = await fetch(`api_delete_record.php?id=${id}`);
        const result = await response.json();

        if (result.success) {
            alert("紀錄已刪除");
            // 直接重新整理頁面獲取最新資料庫內容
            location.reload();
        } else {
            alert("刪除失敗：" + result.message);
        }
    } catch (e) {
        console.error("刪除請求出錯:", e);
        alert("連線伺服器失敗");
    }
};

// --- 4. 會員與紀錄管理 ---

function renderMemberList(users) {
    const tbody = document.getElementById("memberTableBody");
    if (!tbody) return;
    tbody.innerHTML = users.map((u) => `
        <tr>
            <td>${u.username}</td>
            <td>${u.real_name}</td>
            <td>${u.phone}</td>
            <td>${u.email}</td>
            <td><span class="delete-link" style="color:gray;">(權限控制)</span></td>
        </tr>
    `).join('');
}

// 修復：渲染行程預約紀錄
function renderCustomerRecords() {
    const tbody = document.getElementById("recordTableBody");
    if (!tbody) return;

    // 從 PHP 傳過來的全域變數讀取 (需確認 admin.php 有輸出 window.dbRecords)
    const records = window.dbRecords || [];

    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">目前尚無紀錄</td></tr>';
        return;
    }

    tbody.innerHTML = records.map((r) => {
        let itineraryText = "";
        try {
            const items = JSON.parse(r.itinerary_json);
            itineraryText = items.map(i => i.name).join(' → ');
        } catch(e) { itineraryText = "資料解析錯誤"; }

        return `
            <tr>
                <td>${r.created_at}</td>
                <td>${r.user_name}</td>
                <td>${r.total_stops}</td>
                <td style="font-size:12px;">${itineraryText}</td>
                <td><button onclick="deleteRecord(${r.id})">刪除</button></td>
            </tr>
        `;
    }).join('');
}

window.clearForm = function() {
    ["evTitle", "evLocation", "evImg", "evLat", "evLng", "evDesc"].forEach(id => document.getElementById(id).value = "");
}

window.adminLogout = function() {
    localStorage.removeItem("admin");
    location.href = "logout.php";
}