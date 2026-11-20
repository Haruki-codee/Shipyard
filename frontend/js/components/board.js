import { createCardElement } from "./card.js";
import { openTaskModal } from "./taskModal.js";
import { api } from "../api.js";
import { toast } from "../utils/toast.js";
import { escapeHtml } from "../utils/markdown.js";

export function renderBoardView(container, props) {
  const canEdit = props.board.role !== "viewer";
  let draggedTaskId = null;
  let sourceColId = null;
  let dropPlaceholder = null;

  container.innerHTML = `
    <div class="kanban-container">
      <div class="kanban-columns" id="kanban-columns">
        ${props.board.columns
          .map((col, colIdx) => `
          <div class="kanban-column" data-col-id="${col.id}" data-col-idx="${colIdx}">
            <div class="column-header">
              <div class="column-title-group">
                <span class="column-dot dot-col-${(colIdx % 4) + 1}"></span>
                <h2 class="column-title">${escapeHtml(col.title)}</h2>
                <span class="column-count" id="count-col-${col.id}">${col.tasks.length}</span>
              </div>
              ${
                canEdit
                  ? `
                <button type="button" class="column-quick-add-btn" data-col-id="${col.id}" title="Add task to ${escapeHtml(col.title)}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </button>
              `
                  : ""
              }
            </div>

            <div class="column-tasks" id="tasks-col-${col.id}" data-col-id="${col.id}"></div>

            ${
              canEdit
                ? `
              <div class="column-composer hidden" id="composer-col-${col.id}">
                <textarea
                  class="composer-input"
                  id="composer-input-${col.id}"
                  placeholder="What needs to be done? (Enter to add, Esc to cancel)"
                  rows="2"
                ></textarea>
                <div class="composer-actions">
                  <button type="button" class="btn btn-sm btn-primary add-task-submit-btn" data-col-id="${col.id}">Add Task</button>
                  <button type="button" class="btn btn-sm btn-ghost composer-cancel-btn" data-col-id="${col.id}">Cancel</button>
                </div>
              </div>
            `
                : ""
            }
          </div>
        `)
          .join("")}
      </div>
    </div>
  `;

  const query = (props.searchQuery || "").toLowerCase().trim();

  // Populate tasks into columns
  props.board.columns.forEach((col) => {
    const colTasksEl = container.querySelector(`#tasks-col-${col.id}`);
    if (!colTasksEl) return;

    let visibleCount = 0;

    col.tasks.forEach((task) => {
      const assignee = props.users.find((u) => u.id === task.assigneeId);
      const isMatch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.labels && task.labels.toLowerCase().includes(query)) ||
        (assignee && assignee.name.toLowerCase().includes(query));

      if (isMatch) visibleCount++;

      const cardEl = createCardElement(task, props.users, canEdit, !isMatch, {
        onClick: (t) => {
          openTaskModal({
            task: t,
            users: props.users,
            canEdit,
            onSave: async (patch) => {
              try {
                await api.updateTask(t.id, patch);
                toast.success("Task updated");
                props.onBoardChange();
              } catch (err) {
                toast.error(err.message);
              }
            },
            onDelete: async () => {
              try {
                await api.deleteTask(t.id);
                toast.success("Task deleted");
                props.onBoardChange();
              } catch (err) {
                toast.error(err.message);
              }
            },
            onClose: () => {},
          });
        },
        onDragStart: (e, t) => {
          draggedTaskId = t.id;
          sourceColId = t.columnId;
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", String(t.id));
          }
        },
        onDragEnd: () => {
          draggedTaskId = null;
          sourceColId = null;
          cleanupPlaceholder();
          container.querySelectorAll(".column-tasks").forEach((el) => {
            el.classList.remove("is-drop-target");
          });
        },
      });

      colTasksEl.appendChild(cardEl);
    });

    if (col.tasks.length === 0) {
      const emptyState = document.createElement("div");
      emptyState.className = "column-empty-state";
      emptyState.innerHTML = `<span>No tasks here</span>`;
      colTasksEl.appendChild(emptyState);
    }
  });

  // Helper for drop placeholder
  const getDropPlaceholder = () => {
    if (!dropPlaceholder) {
      dropPlaceholder = document.createElement("div");
      dropPlaceholder.className = "drop-placeholder";
    }
    return dropPlaceholder;
  };

  const cleanupPlaceholder = () => {
    if (dropPlaceholder && dropPlaceholder.parentNode) {
      dropPlaceholder.parentNode.removeChild(dropPlaceholder);
    }
    dropPlaceholder = null;
  };

  // Drag and Drop column listeners
  if (canEdit) {
    const taskContainers = container.querySelectorAll(".column-tasks");

    taskContainers.forEach((tasksEl) => {
      const colId = Number(tasksEl.getAttribute("data-col-id"));

      tasksEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = "move";
        }

        tasksEl.classList.add("is-drop-target");

        const placeholder = getDropPlaceholder();
        const cards = Array.from(tasksEl.querySelectorAll(".task-card:not(.is-dragging)"));

        let nextCard = null;
        for (const card of cards) {
          const rect = card.getBoundingClientRect();
          const offset = e.clientY - rect.top - rect.height / 2;
          if (offset < 0) {
            nextCard = card;
            break;
          }
        }

        if (nextCard) {
          tasksEl.insertBefore(placeholder, nextCard);
        } else {
          tasksEl.appendChild(placeholder);
        }
      });

      tasksEl.addEventListener("dragleave", (e) => {
        const related = e.relatedTarget;
        if (!tasksEl.contains(related)) {
          tasksEl.classList.remove("is-drop-target");
        }
      });

      tasksEl.addEventListener("drop", async (e) => {
        e.preventDefault();
        tasksEl.classList.remove("is-drop-target");

        if (draggedTaskId === null) return;

        const placeholder = dropPlaceholder;
        let dropIndex = 0;
        if (placeholder && placeholder.parentNode === tasksEl) {
          const siblings = Array.from(tasksEl.children).filter(
            (el) => el.classList.contains("task-card") || el === placeholder
          );
          dropIndex = siblings.indexOf(placeholder);
          if (dropIndex === -1) dropIndex = 0;
        }

        cleanupPlaceholder();

        const tid = draggedTaskId;
        const targetColId = colId;
        draggedTaskId = null;

        try {
          await api.moveTask(tid, targetColId, dropIndex);
          props.onBoardChange();
        } catch (err) {
          toast.error("Failed to move task: " + err.message);
          props.onBoardChange();
        }
      });
    });
  }

  // Quick Add Task event handlers
  if (canEdit) {
    props.board.columns.forEach((col) => {
      const quickAddBtn = container.querySelector(`.column-quick-add-btn[data-col-id="${col.id}"]`);
      const composer = container.querySelector(`#composer-col-${col.id}`);
      const input = container.querySelector(`#composer-input-${col.id}`);
      const submitBtn = container.querySelector(`.add-task-submit-btn[data-col-id="${col.id}"]`);
      const cancelBtn = container.querySelector(`.composer-cancel-btn[data-col-id="${col.id}"]`);

      const openComposer = () => {
        composer?.classList.remove("hidden");
        input?.focus();
      };

      const closeComposer = () => {
        composer?.classList.add("hidden");
        if (input) input.value = "";
      };

      const submitTask = async () => {
        const title = input?.value.trim();
        if (!title) return;
        try {
          await api.addTask(col.id, title);
          toast.success("Task created");
          closeComposer();
          props.onBoardChange();
        } catch (err) {
          toast.error("Failed to add task: " + err.message);
        }
      };

      quickAddBtn?.addEventListener("click", openComposer);
      cancelBtn?.addEventListener("click", closeComposer);
      submitBtn?.addEventListener("click", submitTask);

      input?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          submitTask();
        } else if (e.key === "Escape") {
          closeComposer();
        }
      });
    });
  }
}
