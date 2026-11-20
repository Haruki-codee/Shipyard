# Shipyard: Dev/Ops Kanban

Full-stack Kanban application built with **pure JavaScript, HTML5, CSS3, and Flask API** (zero TypeScript, zero React).

## Quick Start

### 1. Database (Optional for PostgreSQL)
By default, the backend uses SQLite (`backend/instance/kanban.db`). If you prefer PostgreSQL:
```bash
docker compose up -d
```

### 2. Run Flask API & Frontend
Run the Flask server:
```bash
cd backend
pip install -r requirements.txt
python app.py
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser. The Flask server serves both the static frontend (JS, HTML, CSS) and the `/api/...` endpoints.

Alternatively, if you prefer running the frontend separately via a static HTTP server:
```bash
cd frontend
python -m http.server 5173
```
Then navigate to `http://localhost:5173`. The frontend automatically connects to the Flask API at `http://127.0.0.1:5000/api`.

---

## Features
- **Pure JavaScript, HTML5 & CSS3**: No build step, no bundler, no React, no TypeScript. Uses standard browser ES modules.
- **Kanban Board**: Drag-and-drop task reordering and cross-column moves with optimistic UI and live database sync.
- **Markdown Task Descriptions**: Dual Write/Preview and Split-screen Markdown editor with live preview, code highlighting, checklists, and quotes.
- **Board Insights & Velocity**: Overdue task tracking, column distribution progress bars, and weekly deployed velocity charts.
- **Activity & Audit Stream**: Real-time audit log tracking all creations, updates, moves, reorders, and deletions.
- **Role-Based Access Control**: Owner, Editor, and Viewer permissions with email invitations.
- **Instant Search**: Real-time search across tasks, tags, and assignees (press `/` to focus).
- **Dark & Light Modes**: Theme toggle with saved local preference.
