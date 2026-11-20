export function formatRelativeTime(isoString) {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffSec < 45) return "just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDays === 1) return "yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return isoString;
  }
}

export function isOverdue(dueDateIso) {
  if (!dueDateIso) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dueDateIso < today;
}

export function formatDueDate(dueDateIso) {
  if (!dueDateIso) return null;
  const today = new Date().toISOString().slice(0, 10);
  const overdue = dueDateIso < today;

  try {
    const [y, m, d] = dueDateIso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const formatted = dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return {
      text: overdue ? `Overdue (${formatted})` : `Due ${formatted}`,
      overdue,
    };
  } catch {
    return { text: dueDateIso, overdue };
  }
}
