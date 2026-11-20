import { api, setToken } from "../api.js";
import { toast } from "../utils/toast.js";

export function renderAuth(container, onDone) {
  let mode = "login";
  let isLoading = false;
  let errorMessage = "";

  const render = () => {
    container.innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <div class="brand-badge">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 20a2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1"/>
                <path d="M4 18L3 12h18l-1 6"/>
                <path d="M12 12V3l4 4"/>
              </svg>
            </div>
            <h1>Shipyard</h1>
            <p class="auth-subtitle">Dev/Ops Kanban & Team Workspace</p>
          </div>

          <div class="auth-tabs">
            <button type="button" class="tab-btn ${mode === "login" ? "active" : ""}" id="tab-login">Sign In</button>
            <button type="button" class="tab-btn ${mode === "register" ? "active" : ""}" id="tab-register">Create Account</button>
          </div>

          ${
            errorMessage
              ? `<div class="auth-error-banner">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <span>${errorMessage}</span>
                </div>`
              : ""
          }

          <form id="auth-form" class="auth-form">
            ${
              mode === "register"
                ? `
              <div class="form-group">
                <label for="auth-name">Full Name</label>
                <div class="input-with-icon">
                  <svg class="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <input id="auth-name" type="text" placeholder="Alex Morgan" required autocomplete="name" />
                </div>
              </div>
            `
                : ""
            }

            <div class="form-group">
              <label for="auth-email">Email Address</label>
              <div class="input-with-icon">
                <svg class="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                <input id="auth-email" type="email" placeholder="alex@shipyard.io" required autocomplete="email" />
              </div>
            </div>

            <div class="form-group">
              <label for="auth-password">Password</label>
              <div class="input-with-icon">
                <svg class="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input id="auth-password" type="password" placeholder="••••••••" required autocomplete="current-password" />
              </div>
            </div>

            <button type="submit" class="btn btn-primary auth-submit" ${isLoading ? "disabled" : ""}>
              ${
                isLoading
                  ? `<span class="spinner"></span> <span>Please wait…</span>`
                  : mode === "login"
                  ? `Sign In to Board`
                  : `Get Started`
              }
            </button>
          </form>

          <div class="auth-footer">
            <button type="button" class="btn-link" id="toggle-mode-btn">
              ${mode === "login" ? "Don't have an account? Register" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    container.querySelector("#tab-login")?.addEventListener("click", () => {
      if (mode !== "login") {
        mode = "login";
        errorMessage = "";
        render();
      }
    });

    container.querySelector("#tab-register")?.addEventListener("click", () => {
      if (mode !== "register") {
        mode = "register";
        errorMessage = "";
        render();
      }
    });

    container.querySelector("#toggle-mode-btn")?.addEventListener("click", () => {
      mode = mode === "login" ? "register" : "login";
      errorMessage = "";
      render();
    });

    const form = container.querySelector("#auth-form");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorMessage = "";

      const email = container.querySelector("#auth-email")?.value.trim();
      const password = container.querySelector("#auth-password")?.value;
      const name = container.querySelector("#auth-name")?.value.trim();

      if (!email || !password) {
        errorMessage = "Email and password are required.";
        render();
        return;
      }

      if (mode === "register" && !name) {
        errorMessage = "Name is required to register.";
        render();
        return;
      }

      isLoading = true;
      render();

      try {
        const payload = mode === "register" ? { name, email, password } : { email, password };
        const res = await api.auth(mode, payload);
        setToken(res.token, res.user);
        toast.success(mode === "login" ? "Welcome back!" : "Account created successfully!");
        onDone();
      } catch (err) {
        isLoading = false;
        errorMessage = err.message || "Authentication failed.";
        render();
      }
    });
  };

  render();
}
