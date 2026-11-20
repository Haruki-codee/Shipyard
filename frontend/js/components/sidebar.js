import { formatRelativeTime } from "../utils/date.js";
import { escapeHtml } from "../utils/markdown.js";

export function renderSidebar(container, props) {
  let isInviting = false;
  let inviteEmail = "";
  let inviteRole = "editor";

  const render = () => {
    const totalTasks = props.stats
      ? props.stats.perColumn.reduce((acc, c) => acc + c.count, 0)
      : 0;

    container.innerHTML = `
      <aside class="app-sidebar">
        ${
          props.role === "owner"
            ? `
          <div class="sidebar-section invite-section">
            <div class="section-title">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
              <span>Invite Team Member</span>
            </div>
            <form id="invite-form" class="invite-form">
              <div class="invite-inputs">
                <input
                  type="email"
                  id="invite-email-input"
                  class="form-input form-input-sm"
                  placeholder="colleague@company.com"
                  value="${escapeHtml(inviteEmail)}"
                  required
                />
                <select id="invite-role-select" class="form-select form-select-sm">
                  <option value="editor" ${inviteRole === "editor" ? "selected" : ""}>Editor</option>
                  <option value="viewer" ${inviteRole === "viewer" ? "selected" : ""}>Viewer</option>
                </select>
              </div>
              <button type="submit" class="btn btn-primary btn-sm btn-block" ${isInviting ? "disabled" : ""}>
                ${isInviting ? "Inviting…" : "Send Invitation"}
              </button>
            </form>
          </div>
        `
            : ""
        }

        ${
          props.stats
            ? `
          <div class="sidebar-section stats-section">
            <div class="section-title">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              <span>Board Insights</span>
            </div>

            <div class="stats-overview-cards">
              <div class="stat-card">
                <span class="stat-number">${totalTasks}</span>
                <span class="stat-label">Total Tasks</span>
              </div>
              <div class="stat-card ${props.stats.overdue > 0 ? "stat-danger" : ""}">
                <span class="stat-number">${props.stats.overdue}</span>
                <span class="stat-label">Overdue</span>
              </div>
            </div>

            <div class="column-distribution">
              <div class="distribution-header">Work Distribution</div>
              ${props.stats.perColumn
                .map((col) => {
                  const pct = totalTasks > 0 ? Math.round((col.count / totalTasks) * 100) : 0;
                  return `
                  <div class="distribution-row">
                    <div class="distribution-label">
                      <span>${escapeHtml(col.title)}</span>
                      <span class="distribution-count">${col.count}</span>
                    </div>
                    <div class="progress-bar-track">
                      <div class="progress-bar-fill" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
                })
                .join("")}
            </div>

            ${
              props.stats.deployedPerWeek && props.stats.deployedPerWeek.length > 0
                ? `
              <div class="deployed-stats">
                <div class="distribution-header">Deployed Velocity</div>
                <div class="deployed-list">
                  ${props.stats.deployedPerWeek
                    .map(
                      (w) => `
                    <div class="deployed-chip">
                      <span class="deployed-week">${w.week}</span>
                      <span class="deployed-badge">${w.count} done</span>
                    </div>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
                : ""
            }
          </div>
        `
            : ""
        }

        <div class="sidebar-section activity-section">
          <div class="section-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>Activity Stream</span>
          </div>

          <div class="activity-feed">
            ${
              !props.audit || props.audit.length === 0
                ? `<p class="empty-feed">No recent activity on this board.</p>`
                : props.audit
                    .map((item) => {
                      const userInitial = (item.user || "U")[0].toUpperCase();
                      const actionParts = item.action.split(".");
                      const actionType = actionParts[1] || actionParts[0];

                      return `
                  <div class="activity-item">
                    <div class="activity-avatar" title="${escapeHtml(item.user || "User")}">${userInitial}</div>
                    <div class="activity-content">
                      <div class="activity-meta">
                        <span class="activity-user">${escapeHtml(item.user || "User")}</span>
                        <span class="activity-action-tag action-${actionType}">${escapeHtml(actionType)}</span>
                        <span class="activity-time">${formatRelativeTime(item.at)}</span>
                      </div>
                      ${item.detail ? `<div class="activity-detail">${escapeHtml(item.detail)}</div>` : ""}
                    </div>
                  </div>
                `;
                    })
                    .join("")
            }
          </div>
        </div>
      </aside>
    `;

    // Listeners
    const form = container.querySelector("#invite-form");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const emailInput = container.querySelector("#invite-email-input");
      const roleSelect = container.querySelector("#invite-role-select");
      if (!emailInput?.value) return;

      inviteEmail = emailInput.value.trim();
      inviteRole = roleSelect.value;
      isInviting = true;
      render();

      try {
        await props.onInvite(inviteEmail, inviteRole);
        inviteEmail = "";
      } finally {
        isInviting = false;
        render();
      }
    });
  };

  render();
}
