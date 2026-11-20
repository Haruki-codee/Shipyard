import { api, hasToken, setOnUnauthorized } from "./api.js";
import { renderAuth } from "./components/auth.js";
import { renderHeader } from "./components/header.js";
import { renderBoardView } from "./components/board.js";
import { renderSidebar } from "./components/sidebar.js";
import { openCreateBoardModal } from "./components/boardModal.js";
import { toast } from "./utils/toast.js";

class App {
  constructor() {
    this.appEl = document.getElementById("root") || document.getElementById("app") || document.body;
    this.boards = [];
    this.currentBoardId = null;
    this.currentBoard = null;
    this.currentStats = null;
    this.users = [];
    this.searchQuery = "";
    this.isLoading = false;

    // Initialize theme from localStorage or system preference
    const savedTheme = localStorage.getItem("shipyard_theme");
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
    }

    setOnUnauthorized(() => {
      this.render();
    });

    this.init();
  }

  async init() {
    if (!hasToken()) {
      this.render();
      return;
    }

    this.isLoading = true;
    this.renderLoading();

    try {
      // Load boards list
      const boards = await api.boards();
      this.boards = boards;

      if (!boards || boards.length === 0) {
        const created = await api.createBoard("Platform team");
        this.boards = [created];
        this.currentBoardId = created.id;
      } else {
        const savedBoardId = Number(localStorage.getItem("shipyard_active_board"));
        const exists = boards.some((b) => b.id === savedBoardId);
        this.currentBoardId = exists ? savedBoardId : boards[0].id;
      }

      // Load users
      this.users = await api.users();

      // Load current board details
      await this.loadActiveBoard();
    } catch (err) {
      toast.error(err.message || "Failed to load board data.");
    } finally {
      this.isLoading = false;
      this.render();
    }
  }

  async loadActiveBoard() {
    if (!this.currentBoardId) return;
    try {
      const [board, stats] = await Promise.all([
        api.board(this.currentBoardId),
        api.analytics(this.currentBoardId),
      ]);
      this.currentBoard = board;
      this.currentStats = stats;
      localStorage.setItem("shipyard_active_board", String(this.currentBoardId));
    } catch (err) {
      toast.error("Could not load board: " + err.message);
    }
  }

  renderLoading() {
    this.appEl.innerHTML = `
      <div class="app-loading-screen">
        <div class="loading-spinner"></div>
        <div class="loading-text">Loading Shipyard workspace…</div>
      </div>
    `;
  }

  render() {
    if (!hasToken()) {
      renderAuth(this.appEl, () => {
        this.init();
      });
      return;
    }

    if (!this.currentBoard) {
      this.renderLoading();
      return;
    }

    this.appEl.innerHTML = `
      <div class="app-layout">
        <div id="header-container"></div>
        <main class="main-content">
          <div id="board-container" class="board-pane"></div>
          <div id="sidebar-container" class="sidebar-pane"></div>
        </main>
      </div>
    `;

    this.renderHeader();
    this.renderBoard();
    this.renderSidebar();
  }

  renderHeader() {
    const headerContainer = this.appEl.querySelector("#header-container");
    if (!headerContainer || !this.currentBoard) return;

    renderHeader(headerContainer, {
      boardName: this.currentBoard.name,
      role: this.currentBoard.role,
      boards: this.boards,
      currentBoardId: this.currentBoard.id,
      searchQuery: this.searchQuery,
      onSelectBoard: async (boardId) => {
        this.currentBoardId = boardId;
        this.isLoading = true;
        await this.loadActiveBoard();
        this.isLoading = false;
        this.render();
      },
      onCreateBoardClick: () => {
        openCreateBoardModal(async (name) => {
          try {
            const created = await api.createBoard(name);
            toast.success(`Board "${name}" created!`);
            this.boards.push(created);
            this.currentBoardId = created.id;
            await this.loadActiveBoard();
            this.render();
          } catch (err) {
            toast.error("Failed to create board: " + err.message);
            throw err;
          }
        });
      },
      onSearchChange: (query) => {
        this.searchQuery = query;
        this.renderBoard();
      },
      onSignOut: () => {
        this.currentBoard = null;
        this.currentBoardId = null;
        this.render();
      },
    });
  }

  renderBoard() {
    const boardContainer = this.appEl.querySelector("#board-container");
    if (!boardContainer || !this.currentBoard) return;

    renderBoardView(boardContainer, {
      board: this.currentBoard,
      users: this.users,
      searchQuery: this.searchQuery,
      onBoardChange: async () => {
        await this.loadActiveBoard();
        this.renderBoard();
        this.renderSidebar();
      },
    });
  }

  renderSidebar() {
    const sidebarContainer = this.appEl.querySelector("#sidebar-container");
    if (!sidebarContainer || !this.currentBoard) return;

    renderSidebar(sidebarContainer, {
      role: this.currentBoard.role,
      stats: this.currentStats,
      audit: this.currentBoard.audit,
      onInvite: async (email, role) => {
        try {
          await api.addMember(this.currentBoard.id, email, role);
          toast.success(`Invitation sent to ${email}`);
          await this.loadActiveBoard();
          this.renderSidebar();
        } catch (err) {
          toast.error(err.message);
          throw err;
        }
      },
    });
  }
}

// Bootstrap application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  new App();
});
