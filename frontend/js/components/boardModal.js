export function openCreateBoardModal(onCreate) {
  const existingOverlay = document.getElementById("board-modal-overlay");
  if (existingOverlay) existingOverlay.remove();

  const overlay = document.createElement("div");
  overlay.id = "board-modal-overlay";
  overlay.className = "modal-overlay fade-in";

  let isSubmitting = false;

  overlay.innerHTML = `
    <div class="modal-card modal-card-sm scale-in">
      <div class="modal-top">
        <h2 class="modal-heading">Create New Board</h2>
        <button type="button" class="modal-close-btn" id="board-modal-close" aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <form id="create-board-form">
        <div class="modal-body">
          <div class="form-group">
            <label for="board-name-input">Board Name</label>
            <input
              type="text"
              id="board-name-input"
              class="form-input"
              placeholder="e.g. Infrastructure, Mobile App, Q4 Roadmap"
              required
              autocomplete="off"
            />
          </div>
          <p class="form-hint">
            New boards come preconfigured with Backlog, In progress, In review, and Deployed columns.
          </p>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" id="board-modal-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary" id="board-modal-submit">
            <span>Create Board</span>
          </button>
        </div>
      </form>
    </div>
  `;

  const close = () => {
    overlay.classList.remove("fade-in");
    overlay.classList.add("fade-out");
    setTimeout(() => overlay.remove(), 200);
  };

  overlay.querySelector("#board-modal-close")?.addEventListener("click", close);
  overlay.querySelector("#board-modal-cancel")?.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  const form = overlay.querySelector("#create-board-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const input = overlay.querySelector("#board-name-input");
    const name = input?.value.trim();
    if (!name) return;

    isSubmitting = true;
    const submitBtn = overlay.querySelector("#board-modal-submit");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Creating…</span>`;
    }

    try {
      await onCreate(name);
      close();
    } catch {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Create Board</span>`;
      }
    }
  });

  document.body.appendChild(overlay);
  setTimeout(() => {
    overlay.querySelector("#board-name-input")?.focus();
  }, 100);
}
