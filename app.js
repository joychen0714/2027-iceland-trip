const trip = window.ICELAND_DATA.trip;
const baseUrl = "https://iceland-lilac.vercel.app/";

const state = {
  dayIndex: Math.min(2, trip.days.length - 1),
  panel: "itinerary",
};

const cityColors = [
  "#31b982",
  "#df6c18",
  "#8c49b7",
  "#2e95b8",
  "#be8c20",
  "#d85f76",
  "#5671c8",
  "#4f9f5f",
];

const extraReminders = [
  {
    label: "安全",
    title: "冰島緊急電話與回報",
    note: "緊急電話是 112。建議下載 SafeTravel Iceland app，冬季自駕每天出發前確認 road.is、vedur.is 與 safetravel.is。",
  },
  {
    label: "冬季裝備",
    title: "冰爪、防水外層與備用電力",
    note: "瀑布、峽谷、黑沙灘與停車場都可能結冰。每人準備冰爪、防水外套褲、保暖中層、手套、帽子、行動電源與車充。",
  },
  {
    label: "文件",
    title: "護照、駕照與保險資料",
    note: "護照效期、國際駕照、租車保險、旅平險、信用卡與訂房確認信都建議紙本加雲端備份。",
  },
  {
    label: "自駕",
    title: "不要把每日路線排滿",
    note: "2 月日照短且天氣變化快，每天至少保留 1 個可跳過景點；遇到黃橙紅色警報時以取消移動為優先。",
  },
  {
    label: "飲食",
    title: "超市補給節點",
    note: "越往東超市越少，Selfoss、Vik、Kirkjubæjarklaustur、Hofn 是重要補給點。建議車上常備水、熱飲、泡麵、堅果與高熱量零食。",
  },
  {
    label: "極光",
    title: "極光不是排程，是備案",
    note: "每晚看雲量與 KP 值即可，別為了追極光疲勞駕駛。若住宿附近低光害，飯後短暫外出觀察最穩。",
  },
];

const cityColorMap = new Map();

function qs(id) {
  return document.getElementById(id);
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fullImage(path) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return new URL(path, baseUrl).toString();
}

function toDateOnly(value) {
  return value ? String(value).slice(0, 10) : "";
}

function dayNumber(index) {
  return `D${index + 1}`;
}

function shortDate(day) {
  return day.date.replace(/[（）一二三四五六日]/g, "");
}

function setCityColor(city) {
  if (!cityColorMap.has(city)) {
    cityColorMap.set(city, cityColors[cityColorMap.size % cityColors.length]);
  }
  return cityColorMap.get(city);
}

function categoryEmoji(item) {
  const title = item["行程"] || "";
  const type = item["性質"] || "";
  if (type.includes("交通") || /Flight|巴士|機場|取車|還車/.test(title)) return "🚐";
  if (/早餐|午餐|晚餐|美食|超市|採買|小吃|咖啡|餐/.test(title)) return "🍽️";
  if (/溫泉|藍湖|泳池|Sky Lagoon|Lagoon/.test(title)) return "♨️";
  if (/瀑布/.test(title)) return "💧";
  if (/冰|冰川|冰洞|鑽石/.test(title)) return "🧊";
  if (/教堂|音樂廳|博物館|中心/.test(title)) return "🏛️";
  if (/黑沙灘|海灘|岬角/.test(title)) return "🌊";
  return "📍";
}

function categoryTag(item) {
  const title = item["行程"] || "";
  const type = item["性質"] || "";
  if (type.includes("交通") || /Flight|巴士|機場|取車|還車/.test(title)) {
    return `<span class="tag transport">交通</span>`;
  }
  if (/早餐|午餐|晚餐|美食|超市|採買|小吃|咖啡|餐/.test(title)) {
    return `<span class="tag food">美食</span>`;
  }
  return `<span class="tag spot">景點</span>`;
}

function findHotel(day) {
  const currentDate = toDateOnly(day.items[0]?.["日期"]);
  return trip.hotels?.find((hotel) => {
    const checkin = toDateOnly(hotel["入住日期"]);
    const checkout = toDateOnly(hotel["退房日期"]);
    return currentDate >= checkin && currentDate < checkout;
  });
}

function findAttractionForItem(item) {
  const title = item["行程"] || "";
  return trip.attractions?.find((spot) => {
    const mainName = spot.title.split(" ")[0];
    return title.includes(mainName) || spot.title.includes(title.split(" ")[0]);
  });
}

function markdownToReadableHtml(markdown = "") {
  const normalized = String(markdown)
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^---+$/gm, "")
    .trim();

  return normalized
    .split(/\n{2,}/)
    .map((block) => {
      const text = block.trim();
      if (!text) return "";
      if (text.startsWith("### ")) return `<h4>${escapeHtml(text.slice(4))}</h4>`;
      if (text.startsWith("## ")) return `<h3>${escapeHtml(text.slice(3))}</h3>`;
      if (text.startsWith("# ")) return `<h3>${escapeHtml(text.slice(2))}</h3>`;
      if (text.startsWith(">")) {
        return `<blockquote>${escapeHtml(text.replace(/^>\s?/gm, ""))}</blockquote>`;
      }
      if (/^[-*]\s/m.test(text)) {
        const items = text.split("\n").map((line) => line.replace(/^[-*]\s*/, "").trim()).filter(Boolean);
        return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
      }
      return `<p>${escapeHtml(text).replaceAll("\n", "<br>")}</p>`;
    })
    .join("");
}

function renderHeader() {
  const day = trip.days[state.dayIndex];
  const hotel = findHotel(day);
  const color = setCityColor(day.city);
  qs("cityPill").textContent = day.city;
  qs("cityPill").style.background = `${color}22`;
  qs("cityPill").style.color = color;
  qs("dayTitle").textContent = `Day${state.dayIndex + 1}・${day.date.split("（")[0]}・${day.city}`;
  qs("hotelLine").textContent = hotel ? `🏨 ${hotel["飯店名稱"]}` : "✈️ 移動日，今晚以航班銜接為主";
}

function renderDays() {
  qs("dayStrip").innerHTML = trip.days.map((day, index) => {
    const color = setCityColor(day.city);
    return `
      <button class="day-button ${index === state.dayIndex ? "active" : ""}" style="--day-color:${color}" type="button" data-day="${index}">
        <strong>${dayNumber(index)}</strong>
        <span>${escapeHtml(shortDate(day))}</span>
      </button>
    `;
  }).join("");

  qs("dayStrip").querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.dayIndex = Number(button.dataset.day);
      render();
      button.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
  });
}

function renderLegend() {
  const cities = [...new Set(trip.days.map((day) => day.city))];
  qs("cityLegend").innerHTML = cities.map((city) => `
    <span class="legend-item">
      <i class="legend-dot" style="--dot:${setCityColor(city)}"></i>${escapeHtml(city)}
    </span>
  `).join("");
}

function renderStay() {
  const day = trip.days[state.dayIndex];
  const hotel = findHotel(day);
  if (!hotel) {
    qs("stayBanner").innerHTML = `
      <span class="emoji">✈️</span>
      <div>
        <small>今晚移動</small>
        <h2>航班或跨城市移動日</h2>
      </div>
      <span></span>
    `;
    return;
  }
  const map = hotel["Google Map位置"];
  qs("stayBanner").innerHTML = `
    ${hotel.imageUrl ? `<img class="stay-photo" src="${fullImage(hotel.imageUrl)}" alt="${escapeHtml(hotel["飯店名稱"])}" loading="lazy">` : `<span class="emoji">🏨</span>`}
    <div>
      <small>今晚住宿</small>
      <h2>${escapeHtml(hotel["飯店名稱"])}</h2>
      <p>${escapeHtml(hotel["房型"] || "")}・${escapeHtml(hotel["訂房平台"] || "")}・${escapeHtml(hotel["金額顯示"] || "")}</p>
    </div>
    ${map ? `<a class="map-link" href="${escapeHtml(map)}" target="_blank" rel="noreferrer">▣ 地圖</a>` : "<span></span>"}
  `;
}

function renderTimeline() {
  const day = trip.days[state.dayIndex];
  qs("timeline").innerHTML = day.items.map((item) => {
    const map = item["Google Map位置"];
    const winter = item["冬季狀況"];
    const spot = findAttractionForItem(item);
    const image = item.imageUrl || spot?.imageUrl;
    const cardClass = item["性質"]?.includes("交通") ? "transport" : winter ? "warning" : "";
    return `
      <div class="timeline-row">
        <div class="time">${escapeHtml(item.displayTime || "")}</div>
        <article class="item-card ${cardClass}">
          ${image ? `<img class="item-image" src="${fullImage(image)}" alt="${escapeHtml(item["行程"])}" loading="lazy">` : ""}
          <div class="item-title">
            <span class="emoji">${categoryEmoji(item)}</span>
            <h3>${escapeHtml(item["行程"])}</h3>
            ${categoryTag(item)}
            ${winter ? `<span class="tag warn">冬季</span>` : `<span class="tag done">已確認</span>`}
          </div>
          <p>${escapeHtml(item["說明"])}</p>
          ${winter ? `<p class="winter-note">${escapeHtml(winter)}</p>` : ""}
          ${spot ? `
            <details class="inline-details">
              <summary>完整景點細節</summary>
              <strong>${escapeHtml(spot.title)}</strong>
              <p>${escapeHtml(spot.description || "")}</p>
              <p>${escapeHtml(spot.focus || "")}</p>
            </details>
          ` : ""}
          <div class="card-actions">
            ${map ? `<a class="soft-button" href="${escapeHtml(map)}" target="_blank" rel="noreferrer">▣ 地圖</a>` : ""}
          </div>
        </article>
      </div>
    `;
  }).join("");
}

function renderExpenses() {
  const expenses = trip.expenses;
  qs("expenseSummary").innerHTML = `
    <article class="summary-card"><small>總支出</small><strong>${expenses.totalDisplay}</strong></article>
    <article class="summary-card"><small>個人估算</small><strong>${expenses.personalTotalDisplay}</strong></article>
    <article class="summary-card"><small>已付款</small><strong>${expenses.paidPersonalTotalDisplay}</strong></article>
    <article class="summary-card"><small>人數</small><strong>${expenses.participantCount} 人</strong></article>
  `;
  const max = Math.max(...expenses.categories.map((item) => item.amount));
  qs("expenseList").innerHTML = [
    ...expenses.categories.map((item) => `
      <article class="expense-card">
        <div>
          <small>${escapeHtml(item.note)}</small>
          <strong>${escapeHtml(item.category)}</strong>
        </div>
        <strong>${escapeHtml(item.amountDisplay)}</strong>
        <div class="bar"><span style="--width:${Math.max(8, (item.amount / max) * 100)}%"></span></div>
      </article>
    `),
    `<article class="expense-card full-row">
      <div>
        <small>資料來源</small>
        <strong>${escapeHtml(expenses.sources.join("、"))}</strong>
      </div>
    </article>`,
  ].join("");
}

function renderWeather() {
  const day = trip.days[state.dayIndex];
  const warnings = day.items.filter((item) => item["冬季狀況"]).map((item) => ({
    title: item["行程"],
    note: item["冬季狀況"],
  }));
  const related = trip.winter?.filter((item) => day.items.some((entry) => entry["行程"]?.includes(item["行程"]?.split(" ")[0]))).slice(0, 5) || [];
  const cards = [
    {
      label: "即時查核",
      title: "出發前看 road.is、vedur.is、SafeTravel",
      note: "此 app 使用行程資料，不替代即時天氣。冰島冬季以道路、風速、降雪、封路與警報顏色優先。",
    },
    {
      label: "日照",
      title: "2 月日照短，下午不要塞太滿",
      note: "南岸與冰川區請把主要景點放在白天，日落後只安排住宿、採買、晚餐與短距離移動。",
    },
    ...warnings.map((item) => ({ label: "本日冬季狀況", title: item.title, note: item.note })),
    ...related.map((item) => ({ label: "景點提醒", title: item["行程"], note: item["注意事項"] })),
  ];
  qs("weatherBoard").innerHTML = cards.map((card) => `
    <article class="weather-card">
      <small>${escapeHtml(card.label)}</small>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.note)}</p>
    </article>
  `).join("");
}

function renderReminders() {
  const day = trip.days[state.dayIndex];
  const hotel = findHotel(day);
  const flights = trip.flights.filter((flight) => flight["搭乘日期顯示"] === day.date || flight["抵達日期顯示"] === day.date);
  const noteCards = (trip.notes || []).map((note) => ({
    label: "原始備註",
    title: note["備註內容"].split("\n")[0],
    note: note["備註內容"].split("\n").slice(1).join(" ").slice(0, 220),
  }));
  const cards = [
    hotel && {
      label: "本日住宿",
      title: hotel["飯店名稱"],
      note: `${hotel["入住日期顯示"]} ${hotel["入住時間顯示"]} 入住，${hotel["退房日期顯示"]} ${hotel["退房時間顯示"]} 退房。房型：${hotel["房型"] || "未填"}。早餐：${hotel["早餐顯示"] || "未填"}。停車：${hotel["停車位顯示"] || "未填"}。${hotel["額外說明"] || ""}`,
    },
    ...flights.map((flight) => ({
      label: "航班",
      title: `${flight["班機號碼"]} ${flight["出發機場"]} → ${flight["抵達機場"]}`,
      note: `${flight["搭乘日期顯示"]} ${flight["起飛時間顯示"]} 起飛，${flight["抵達日期顯示"]} ${flight["降落時間顯示"]} 抵達。航廈：${flight["出發航廈"] || "未填"} → ${flight["抵達航廈"] || "未填"}。行李：${flight["行李重量"] || "未填"}。`,
    })),
    ...extraReminders,
    ...noteCards,
  ].filter(Boolean);
  qs("reminderList").innerHTML = cards.map((card) => `
    <article class="reminder-card">
      <small>${escapeHtml(card.label)}</small>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.note)}</p>
    </article>
  `).join("");
}

function renderGuide() {
  const selectedDay = trip.days[state.dayIndex].day;
  const currentSpots = trip.attractions.filter((spot) => spot.day === selectedDay);
  const otherSpots = trip.attractions.filter((spot) => spot.day !== selectedDay);
  const spots = [...currentSpots, ...otherSpots];
  qs("guideList").innerHTML = spots.map((spot, index) => `
    <article class="guide-card ${index >= currentSpots.length ? "muted-guide" : ""}" data-spot="${trip.attractions.indexOf(spot)}">
      ${spot.imageUrl ? `<img class="guide-image" src="${fullImage(spot.imageUrl)}" alt="${escapeHtml(spot.title)}" loading="lazy">` : ""}
      <div class="guide-content">
        <small>${escapeHtml(spot.day)}・${escapeHtml(spot.date)}・${escapeHtml(spot.city)}</small>
        <h3>${escapeHtml(spot.title)}</h3>
        <p>${escapeHtml(spot.description || "")}</p>
        ${spot.focus ? `<p class="focus-text">必看：${escapeHtml(spot.focus)}</p>` : ""}
        ${spot.winter ? `<p class="winter-note">${escapeHtml(spot.winter)}</p>` : ""}
        <details class="long-guide">
          <summary>展開完整導覽文字</summary>
          <div class="article-body" data-loaded="false"></div>
        </details>
      </div>
    </article>
  `).join("");

  qs("guideList").querySelectorAll(".long-guide").forEach((details) => {
    details.addEventListener("toggle", () => {
      const body = details.querySelector(".article-body");
      if (!details.open || body.dataset.loaded === "true") return;
      const card = details.closest(".guide-card");
      const spot = trip.attractions[Number(card.dataset.spot)];
      body.innerHTML = markdownToReadableHtml(spot.fullText || "");
      body.dataset.loaded = "true";
    });
  });
}

function bindTabs() {
  document.querySelectorAll(".bottom-tabs button").forEach((button) => {
    button.addEventListener("click", () => {
      state.panel = button.dataset.panel;
      renderPanels();
    });
  });
  qs("weatherQuick").addEventListener("click", () => {
    state.panel = "weather";
    renderPanels();
  });
}

function renderPanels() {
  document.querySelectorAll(".content-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `panel-${state.panel}`);
  });
  document.querySelectorAll(".bottom-tabs button").forEach((button) => {
    button.classList.toggle("active", button.dataset.panel === state.panel);
  });
}

function render() {
  renderHeader();
  renderDays();
  renderLegend();
  renderStay();
  renderTimeline();
  renderExpenses();
  renderWeather();
  renderReminders();
  renderGuide();
  renderPanels();
}

bindTabs();
render();
