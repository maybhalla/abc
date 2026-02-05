// State
let currentCategory = "all";
let currentSort = "trending";
let currentView = "grid";
let searchQuery = "";

// DOM elements
const appGrid = document.getElementById("appGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const categoryPills = document.getElementById("categoryPills");
const noResults = document.getElementById("noResults");
const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");
const totalAppsEl = document.getElementById("totalApps");
const totalDownloadsEl = document.getElementById("totalDownloads");

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  updateStats();
  renderApps();
  setupEventListeners();
});

function setupEventListeners() {
  // Search
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderApps();
  });

  // Sort
  sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    renderApps();
  });

  // Category pills
  categoryPills.addEventListener("click", (e) => {
    if (e.target.classList.contains("pill")) {
      categoryPills.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      e.target.classList.add("active");
      currentCategory = e.target.dataset.category;
      renderApps();
    }
  });

  // View toggle
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentView = btn.dataset.view;
      appGrid.classList.toggle("list-view", currentView === "list");
    });
  });

  // Modal
  modalClose.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

function getFilteredApps() {
  let apps = [...trendingApps];

  // Filter by category
  if (currentCategory !== "all") {
    apps = apps.filter((app) => app.category === currentCategory);
  }

  // Filter by search
  if (searchQuery) {
    apps = apps.filter(
      (app) =>
        app.name.toLowerCase().includes(searchQuery) ||
        app.developer.toLowerCase().includes(searchQuery) ||
        app.description.toLowerCase().includes(searchQuery) ||
        app.category.toLowerCase().includes(searchQuery)
    );
  }

  // Sort
  switch (currentSort) {
    case "rating":
      apps.sort((a, b) => b.rating - a.rating);
      break;
    case "downloads":
      apps.sort((a, b) => b.downloadsNum - a.downloadsNum);
      break;
    case "newest":
      apps.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
      break;
    case "trending":
    default:
      apps.sort((a, b) => parseFloat(b.trend) - parseFloat(a.trend));
      break;
  }

  return apps;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return "\u2605".repeat(full) + (half ? "\u00BD" : "") + "\u2606".repeat(empty);
}

function getTagHTML(tag) {
  const classes = {
    trending: "tag-trending",
    new: "tag-new",
    hot: "tag-hot",
    free: "tag-free",
  };
  return `<span class="tag ${classes[tag] || ""}">${tag}</span>`;
}

function renderApps() {
  const apps = getFilteredApps();

  if (apps.length === 0) {
    appGrid.innerHTML = "";
    noResults.style.display = "block";
    return;
  }

  noResults.style.display = "none";

  appGrid.innerHTML = apps
    .map(
      (app, i) => `
    <div class="app-card" data-id="${app.id}" style="animation-delay: ${i * 0.05}s" onclick="openModal(${app.id})">
      <div class="trend-badge ${app.trendUp ? "" : "down"}">
        ${app.trendUp ? "\u25B2" : "\u25BC"} ${app.trend}
      </div>
      <div class="app-card-header">
        <div class="app-icon" style="background: ${app.iconBg}">${app.icon}</div>
        <div class="app-info">
          <div class="app-name">${app.name}</div>
          <div class="app-developer">${app.developer}</div>
        </div>
      </div>
      <div class="app-description">${app.description}</div>
      <div class="app-meta">
        <div class="app-rating">
          <span class="stars">${renderStars(app.rating)}</span>
          ${app.rating}
        </div>
        <div class="app-downloads">${app.downloads} downloads</div>
      </div>
      <div class="app-tags">
        ${app.tags.map(getTagHTML).join("")}
      </div>
    </div>
  `
    )
    .join("");
}

function openModal(id) {
  const app = trendingApps.find((a) => a.id === id);
  if (!app) return;

  modalContent.innerHTML = `
    <div class="modal-header">
      <div class="modal-icon" style="background: ${app.iconBg}">${app.icon}</div>
      <div>
        <div class="modal-title">${app.name}</div>
        <div class="modal-developer">${app.developer}</div>
        <div class="app-tags" style="margin-top:8px">
          ${app.tags.map(getTagHTML).join("")}
        </div>
      </div>
    </div>
    <div class="modal-stats">
      <div class="modal-stat">
        <div class="modal-stat-value">${app.rating}</div>
        <div class="modal-stat-label">Rating</div>
      </div>
      <div class="modal-stat">
        <div class="modal-stat-value">${app.downloads}</div>
        <div class="modal-stat-label">Downloads</div>
      </div>
      <div class="modal-stat">
        <div class="modal-stat-value">${app.trend}</div>
        <div class="modal-stat-label">Growth</div>
      </div>
    </div>
    <div class="modal-description">${app.fullDescription}</div>
    <div class="modal-features">
      <h3>Key Features</h3>
      <ul>
        ${app.features.map((f) => `<li>${f}</li>`).join("")}
      </ul>
    </div>
    <div style="display:flex;gap:16px;margin-top:16px;font-size:13px;color:var(--text-muted)">
      <span>Size: ${app.size}</span>
      <span>Platform: ${app.platform}</span>
    </div>
    <button class="modal-cta" onclick="closeModal()">Get App</button>
  `;

  modalOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalOverlay.classList.remove("open");
  document.body.style.overflow = "";
}

function updateStats() {
  totalAppsEl.textContent = trendingApps.length;

  const totalDl = trendingApps.reduce((sum, app) => sum + app.downloadsNum, 0);
  if (totalDl >= 1e9) {
    totalDownloadsEl.textContent = (totalDl / 1e9).toFixed(1) + "B+";
  } else {
    totalDownloadsEl.textContent = (totalDl / 1e6).toFixed(0) + "M+";
  }
}
