import { renderMarkdown, escapeHtml } from "../utils/markdown.js";
import { toast } from "../utils/toast.js";

export function openTaskModal(props) {
  const existingOverlay = document.getElementById("task-modal-overlay");
  if (existingOverlay) existingOverlay.remove();

  const overlay = document.createElement("div");
  overlay.id = "task-modal-overlay";
  overlay.className = "modal-overlay fade-in";

  const isNew = Boolean(props.isNew || !props.task?.id);
  const taskData = props.task || {};

  let title = taskData.title || "";
  let description = taskData.description || "";
  let assigneeId = taskData.assigneeId ?? null;
  let priority = taskData.priority || "medium";
  let dueDate = taskData.dueDate || "";
  let labels = taskData.labels || "";
  let activeTab = "split";
  let isSaving = false;

  const renderModal = () => {
    const isMobile = window.innerWidth < 768;
    const currentTab = isMobile && activeTab === "split" ? "write" : activeTab;
    const badgeLabel = isNew
      ? `NEW TASK${props.columnTitle ? ` · ${escapeHtml(props.columnTitle)}` : ""}`
      : `TASK #${taskData.id}`;

    overlay.innerHTML = `
      <div class="modal-card scale-in" id="modal-card">
        <div class="modal-top">
          <div class="modal-meta-tag">
            <span class="task-number">${badgeLabel}</span>
          </div>
          <button type="button" class="modal-close-btn" id="modal-close-btn" aria-label="Close modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <input
              type="text"
              class="modal-title-input"
              id="task-title-input"
              placeholder="Task title…"
              value="${escapeHtml(title)}"
              ${!props.canEdit ? "disabled" : ""}
            />
          </div>

          <div class="modal-meta-grid">
            <div class="meta-field">
              <label for="task-assignee-select">Assignee</label>
              <select id="task-assignee-select" class="form-select" ${!props.canEdit ? "disabled" : ""}>
                <option value="">Unassigned</option>
                ${props.users
                  .map(
                    (u) => `
                  <option value="${u.id}" ${u.id === assigneeId ? "selected" : ""}>${escapeHtml(u.name)}</option>
                `
                  )
                  .join("")}
              </select>
            </div>

            <div class="meta-field">
              <label for="task-priority-select">Priority</label>
              <select id="task-priority-select" class="form-select" ${!props.canEdit ? "disabled" : ""}>
                <option value="low" ${priority === "low" ? "selected" : ""}>🟢 Low</option>
                <option value="medium" ${priority === "medium" ? "selected" : ""}>🔵 Medium</option>
                <option value="high" ${priority === "high" ? "selected" : ""}>🟠 High</option>
                <option value="critical" ${priority === "critical" ? "selected" : ""}>🔴 Critical</option>
              </select>
            </div>

            <div class="meta-field">
              <label for="task-due-input">Due Date</label>
              <input
                type="date"
                id="task-due-input"
                class="form-input"
                value="${dueDate}"
                ${!props.canEdit ? "disabled" : ""}
              />
            </div>

            <div class="meta-field">
              <label for="task-labels-input">Labels (comma-separated)</label>
              <input
                type="text"
                id="task-labels-input"
                class="form-input"
                placeholder="bug, deploy, frontend"
                value="${escapeHtml(labels)}"
                ${!props.canEdit ? "disabled" : ""}
              />
            </div>
          </div>

          <div class="desc-section">
            <div class="desc-header">
              <label>Description (Markdown)</label>
              <div class="desc-view-tabs">
                <button type="button" class="view-tab ${currentTab === "write" ? "active" : ""}" id="tab-write">Write</button>
                <button type="button" class="view-tab ${currentTab === "preview" ? "active" : ""}" id="tab-preview">Preview</button>
                ${!isMobile ? `<button type="button" class="view-tab ${currentTab === "split" ? "active" : ""}" id="tab-split">Split</button>` : ""}
              </div>
            </div>

            <div class="desc-container ${currentTab}">
              <div class="desc-write-pane ${currentTab === "preview" ? "hidden" : ""}">
                <textarea
                  id="task-desc-input"
                  class="desc-textarea"
                  placeholder="Add detailed task description, checklists, links, or code blocks in Markdown…"
                  rows="9"
                  ${!props.canEdit ? "disabled" : ""}
                >${escapeHtml(description)}</textarea>
              </div>
              <div class="desc-preview-pane md-content ${currentTab === "write" ? "hidden" : ""}" id="md-preview">
                ${renderMarkdown(description)}
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <div class="modal-footer-left">
            ${
              props.canEdit && !isNew
                ? `
              <button type="button" class="btn btn-danger-outline" id="delete-task-btn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                <span>Delete Task</span>
              </button>
            `
                : ""
            }
          </div>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-secondary" id="cancel-task-btn">Cancel</button>
            ${
              props.canEdit
                ? `
              <button type="button" class="btn btn-primary" id="save-task-btn">
                <span>${isNew ? "Create Task" : "Save Changes"}</span>
                <kbd class="kbd-hint">Ctrl+Enter</kbd>
              </button>
            `
                : ""
            }
          </div>
        </div>
      </div>
    `;

    bindEvents();
  };

  const syncStateFromInputs = () => {
    const titleEl = overlay.querySelector("#task-title-input");
    if (titleEl) title = titleEl.value;

    const descEl = overlay.querySelector("#task-desc-input");
    if (descEl) description = descEl.value;

    const assigneeEl = overlay.querySelector("#task-assignee-select");
    if (assigneeEl) assigneeId = assigneeEl.value ? Number(assigneeEl.value) : null;

    const prioEl = overlay.querySelector("#task-priority-select");
    if (prioEl) priority = prioEl.value || "medium";

    const dueEl = overlay.querySelector("#task-due-input");
    if (dueEl) dueDate = dueEl.value;

    const labelsEl = overlay.querySelector("#task-labels-input");
    if (labelsEl) labels = labelsEl.value;
  };

  const handleSave = async () => {
    if (isSaving) return;
    syncStateFromInputs();
    if (!title.trim()) {
      toast.error("Task title cannot be empty");
      overlay.querySelector("#task-title-input")?.focus();
      return;
    }

    isSaving = true;
    const saveBtn = overlay.querySelector("#save-task-btn");
    if (saveBtn) saveBtn.disabled = true;

    try {
      await props.onSave({
        title: title.trim(),
        description,
        assigneeId,
        priority,
        dueDate: dueDate || null,
        labels: labels.trim(),
      });
      closeModal();
    } catch {
      isSaving = false;
      if (saveBtn) saveBtn.disabled = false;
    }
  };

  const closeModal = () => {
    window.removeEventListener("keydown", onKeyDown);
    overlay.classList.remove("fade-in");
    overlay.classList.add("fade-out");
    setTimeout(() => {
      overlay.remove();
      if (props.onClose) props.onClose();
    }, 200);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      closeModal();
    } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (props.canEdit) handleSave();
    }
  };

  const bindEvents = () => {
    overlay.querySelector("#modal-close-btn")?.addEventListener("click", closeModal);
    overlay.querySelector("#cancel-task-btn")?.addEventListener("click", closeModal);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });

    const descEl = overlay.querySelector("#task-desc-input");
    const previewEl = overlay.querySelector("#md-preview");

    descEl?.addEventListener("input", () => {
      description = descEl.value;
      if (previewEl) {
        previewEl.innerHTML = renderMarkdown(description);
      }
    });

    overlay.querySelector("#tab-write")?.addEventListener("click", () => {
      syncStateFromInputs();
      activeTab = "write";
      renderModal();
    });

    overlay.querySelector("#tab-preview")?.addEventListener("click", () => {
      syncStateFromInputs();
      activeTab = "preview";
      renderModal();
    });

    overlay.querySelector("#tab-split")?.addEventListener("click", () => {
      syncStateFromInputs();
      activeTab = "split";
      renderModal();
    });

    overlay.querySelector("#save-task-btn")?.addEventListener("click", handleSave);

    overlay.querySelector("#delete-task-btn")?.addEventListener("click", () => {
      if (confirm(`Are you sure you want to delete "${title || "this task"}"? This action cannot be undone.`)) {
        props.onDelete();
        closeModal();
      }
    });
  };

  window.addEventListener("keydown", onKeyDown);
  document.body.appendChild(overlay);
  renderModal();

  setTimeout(() => {
    const titleInput = overlay.querySelector("#task-title-input");
    titleInput?.focus();
  }, 100);
}
