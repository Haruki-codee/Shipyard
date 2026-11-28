# 🚢 Shipyard:

A full-stack Kanban board for dev and ops teams. Built with **pure JavaScript, HTML5, CSS3** and a **Flask API**.

![Shipyard board screenshot]
## 📸 Screenshots

### Kanban Board
![Kanban board](docs/sign.png)

### Markdown Editor
![Markdown editor](docs/mainui.png)

### Board Insights
![Board insights](docs/task.png)

### Dark Mode
![Dark mode](docs/dashborad.png)

---

## ✨ Features

| Feature | What it does |
|---|---|
| **Kanban board** | Drag and drop tasks to reorder them or move them between columns. The UI updates instantly and syncs with the database. |
| **Markdown descriptions** | Write task details in Markdown. Use Write, Preview, or Split view with live preview, code highlighting, checklists, and quotes. |
| **Board insights** | See overdue tasks, progress bars per column, and a weekly chart of deployed tasks (velocity). |
| **Activity log** | Every create, update, move, reorder, and delete is recorded in a live audit stream. |
| **Role-based access** | Three roles: **Owner**, **Editor**, **Viewer**. Invite people by email. |
| **Instant search** | Search tasks, tags, and assignees as you type. Press `/` to jump to the search box. |
| **Dark and light mode** | Switch themes anytime. Your choice is saved in the browser. |

---

## 🧰 Tech Stack

- **Frontend:** JavaScript (ES modules), HTML5, CSS3
- **Backend:** Python, Flask (REST API)
- **Database:** SQLite by default, PostgreSQL optional (via Docker)

---

## 🚀 Getting Started

### Requirements

- Python 3.9 or newer
- pip
- Docker (only if you want PostgreSQL)

### 1. Choose a database

**SQLite (default).** Nothing to set up. The database file is created at `backend/instance/kanban.db`.

**PostgreSQL (optional).** Start it with Docker:

```bash
docker compose up -d
```

### 2. Run the app

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Open **http://localhost:5000**. Flask serves both the frontend files and the `/api/...` endpoints, so this is all you need.

### Run the frontend separately (optional)

If you want to serve the frontend on its own:

```bash
cd frontend
python -m http.server 5173
```

Then open **http://localhost:5173**. The frontend calls the Flask API at `http://127.0.0.1:5000/api`, so keep the backend running too.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `/` | Focus the search box |

---

## 👥 Roles and Permissions

| Role | Can do |
|---|---|
| **Owner** | Everything, including managing members and invitations |
| **Editor** | Create, edit, move, and delete tasks |
| **Viewer** | View the board only |

<!-- TODO: check this table matches what your code actually enforces -->

---

## 📁 Project Structure

```
shipyard/
├── backend/
│   ├── app.py              # Flask app and API routes
│   ├── requirements.txt    # Python dependencies
│   └── instance/
│       └── kanban.db       # SQLite database (created on first run)
├── frontend/               # JS, HTML, CSS (served by Flask or a static server)
├── docker-compose.yml      # Optional PostgreSQL
└── README.md
```

<!-- TODO: add or fix files and folders so this matches your repo -->

---

## 🛠️ Troubleshooting

- **Page loads but no tasks appear (separate frontend):** make sure the Flask server is running on port `5000`.
- **Port 5000 already in use:** stop the other app using it, or change the port in `app.py`.
- **`pip install` fails:** try a virtual environment: `python -m venv venv`, then activate it and install again.


---

Built by [Rishabh Sharma](https://github.com/Haruki-codee)