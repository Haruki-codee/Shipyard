import { setToken, getCurrentUser } from "../api.js";

export function renderHeader(container, props) {
  const user = getCurrentUser();
  const userName = user?.name || "User";
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isDarkMode =
    document.documentElement.getAttribute("data-theme") === "dark" ||
    (!document.documentElement.getAttribute("data-theme") &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  container.innerHTML = `
    <header class="app-header">
      <div class="header-left">
        <div class="brand">
          <div class="brand-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 20a2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1"/>
              <path d="M4 18L3 12h18l-1 6"/>
              <path d="M12 12V3l4 4"/>
            </svg>
          </div>
          <span class="brand-title">Shipyard</span>
        </div>

        <div class="board-selector-wrapper">
          <button class="board-dropdown-trigger" id="board-select-trigger" type="button">
            <span class="board-name">${escapeHtml(props.boardName)}</span>
            <span class="role-chip ${props.role}">${props.role}</span>
            <svg class="chevron-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
          </button>

          <div class="board-dropdown-menu hidden" id="board-dropdown-menu">
            <div class="dropdown-header">Switch Board</div>
            <div class="board-options">
              ${props.boards
                .map(
                  (b) => `
                <button type="button" class="board-option-item ${b.id === props.currentBoardId ? "active" : ""}" data-board-id="${b.id}">
                  <span>${escapeHtml(b.name)}</span>
                  ${b.id === props.currentBoardId ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
                </button>
              `
                )
                .join("")}
            </div>
            <div class="dropdown-divider"></div>
            <button type="button" class="dropdown-action-btn" id="new-board-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Create New Board</span>
            </button>
          </div>
        </div>
      </div>

      <div class="header-center">
        <div class="search-bar">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="global-search-input" placeholder="Search tasks, labels or assignees… (Press / to focus)" value="${escapeHtml(props.searchQuery)}" />
          ${props.searchQuery ? `<button type="button" class="clear-search-btn" id="clear-search"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>` : ""}
        </div>
      </div>

      <div class="header-right">
        <button type="button" class="theme-toggle-btn" id="theme-toggle" title="Toggle color theme" aria-label="Toggle theme">
          ${
            isDarkMode
              ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
              : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
          }
        </button>

        <div class="user-pill" title="Signed in as ${escapeHtml(userName)}">
          <span class="user-avatar">${initials}</span>
          <span class="user-name">${escapeHtml(userName)}</span>
        </div>

        <button type="button" class="btn btn-ghost btn-sm" id="sign-out-btn" title="Sign out">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span class="sign-out-text">Sign out</span>
        </button>
      </div>
    </header>
  `;

  // Listeners
  const dropdownTrigger = container.querySelector("#board-select-trigger");
  const dropdownMenu = container.querySelector("#board-dropdown-menu");

  const closeDropdown = (e) => {
    if (!dropdownTrigger?.contains(e.target) && !dropdownMenu?.contains(e.target)) {
      dropdownMenu?.classList.add("hidden");
      document.removeEventListener("click", closeDropdown);
    }
  };

  dropdownTrigger?.addEventListener("click", () => {
    dropdownMenu?.classList.toggle("hidden");
    if (!dropdownMenu?.classList.contains("hidden")) {
      setTimeout(() => document.addEventListener("click", closeDropdown), 0);
    }
  });

  container.querySelectorAll(".board-option-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bId = Number(btn.getAttribute("data-board-id"));
      if (bId && bId !== props.currentBoardId) {
        dropdownMenu?.classList.add("hidden");
        props.onSelectBoard(bId);
      }
    });
  });

  container.querySelector("#new-board-btn")?.addEventListener("click", () => {
    dropdownMenu?.classList.add("hidden");
    props.onCreateBoardClick();
  });

  const searchInput = container.querySelector("#global-search-input");
  searchInput?.addEventListener("input", (e) => {
    props.onSearchChange(e.target.value);
  });

  container.querySelector("#clear-search")?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    props.onSearchChange("");
  });

  // Hotkey / to focus search
  const handleKeydown = (e) => {
    if (
      e.key === "/" &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA"
    ) {
      e.preventDefault();
      searchInput?.focus();
    }
  };
  window.addEventListener("keydown", handleKeydown);

  // Theme toggle
  container.querySelector("#theme-toggle")?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("shipyard_theme", next);
    renderHeader(container, props);
  });

  // Sign out
  container.querySelector("#sign-out-btn")?.addEventListener("click", () => {
    setToken("");
    props.onSignOut();
  });
}

function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
