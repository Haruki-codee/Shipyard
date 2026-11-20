import { formatDueDate } from "../utils/date.js";
import { escapeHtml } from "../utils/markdown.js";

export function createCardElement(task, users, canEdit, isDimmed, callbacks) {
  const card = document.createElement("article");
  card.className = `task-card ${isDimmed ? "dimmed" : ""}`;
  card.setAttribute("data-task-id", String(task.id));
  card.setAttribute("data-column-id", String(task.columnId));

  if (canEdit) {
    card.setAttribute("draggable", "true");
  }

  const assignee = users.find((u) => u.id === task.assigneeId);
  const initials = assignee
    ? assignee.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "";

  const dueInfo = formatDueDate(task.dueDate);
  const labelList = task.labels
    ? task.labels
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  card.innerHTML = `
    <div class="card-top">
      <span class="badge priority-${task.priority || "medium"}">
        <span class="badge-dot"></span>
        <span class="badge-label">${task.priority || "medium"}</span>
      </span>
      ${
        dueInfo
          ? `
        <span class="badge due-badge ${dueInfo.overdue ? "overdue" : ""}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>${dueInfo.text}</span>
        </span>
      `
          : ""
      }
    </div>

    <div class="card-title">${escapeHtml(task.title)}</div>

    ${
      labelList.length > 0
        ? `
      <div class="card-labels">
        ${labelList.map((l) => `<span class="tag-pill">${escapeHtml(l)}</span>`).join("")}
      </div>
    `
        : ""
    }

    <div class="card-footer">
      <div class="assignee-wrapper">
        ${
          assignee
            ? `<div class="card-avatar" title="Assigned to ${escapeHtml(assignee.name)}">${initials}</div>
               <span class="assignee-name">${escapeHtml(assignee.name)}</span>`
            : `<span class="unassigned-text">Unassigned</span>`
        }
      </div>
      <div class="card-id">#${task.id}</div>
    </div>
  `;

  // Listeners
  card.addEventListener("click", () => {
    if (card.classList.contains("is-dragging")) return;
    callbacks.onClick(task);
  });

  if (canEdit) {
    card.addEventListener("dragstart", (e) => {
      card.classList.add("is-dragging");
      callbacks.onDragStart(e, task);
    });

    card.addEventListener("dragend", (e) => {
      card.classList.remove("is-dragging");
      callbacks.onDragEnd(e);
    });
  }

  return card;
}
