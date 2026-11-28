let token = localStorage.getItem("shipyard_token") ?? localStorage.getItem("token") ?? "";
let currentUser = null;

try {
  const cachedUser = localStorage.getItem("shipyard_user");
  if (cachedUser) currentUser = JSON.parse(cachedUser);
} catch {
  // ignore
}

export function getApiBase() {
  if (typeof window === "undefined") return "/api";
  if (window.location.protocol === "file:") {
    return "http://127.0.0.1:5000/api";
  }
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    if (window.location.port && window.location.port !== "5000") {
      return "http://127.0.0.1:5000/api";
    }
  }
  return "/api";
}

export const getToken = () => token;
export const getCurrentUser = () => currentUser;

export const setToken = (t, user) => {
  token = t || "";
  if (token) {
    localStorage.setItem("shipyard_token", token);
    localStorage.setItem("token", token);
    if (user) {
      currentUser = user;
      localStorage.setItem("shipyard_user", JSON.stringify(user));
    }
  } else {
    localStorage.removeItem("shipyard_token");
    localStorage.removeItem("token");
    localStorage.removeItem("shipyard_user");
    currentUser = null;
  }
};

export const hasToken = () => !!token;

let onUnauthorizedCallback = null;
export const setOnUnauthorized = (cb) => {
  onUnauthorizedCallback = cb;
};

async function req(path, method = "GET", body) {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${getApiBase()}${path}`;
  const res = await fetch(url, {
    method,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    headers,
  });

  if (res.status === 401 && token) {
    setToken("");
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    } else {
      location.reload();
    }
    throw new Error("Session expired. Please sign in again.");
  }

  if (!res.ok) {
    let errorMsg = res.statusText;
    try {
      const data = await res.json();
      if (data && data.error) errorMsg = data.error;
    } catch {
      // ignore
    }
    throw new Error(errorMsg || `Request failed (${res.status})`);
  }

  return res.status === 204 ? undefined : res.json();
}

export const api = {
  auth: (mode, payload) => req(`/auth/${mode}`, "POST", payload),
  users: () => req("/users"),
  boards: () => req("/boards"),
  createBoard: (name) => req("/boards", "POST", { name }),
  board: (id) => req(`/boards/${id}`),
  addTask: (colId, payload) =>
    req(`/columns/${colId}/tasks`, "POST", typeof payload === "string" ? { title: payload } : payload),
  updateTask: (id, patch) => req(`/tasks/${id}`, "PATCH", patch),
  deleteTask: (id) => req(`/tasks/${id}`, "DELETE"),
  moveTask: (id, columnId, index) => req(`/tasks/${id}/move`, "POST", { columnId, index }),
  addMember: (id, email, role) => req(`/boards/${id}/members`, "POST", { email, role }),
  analytics: (id) => req(`/boards/${id}/analytics`),
};
