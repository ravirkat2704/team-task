# Team Task Board — Full-Stack Git Practice

A simple full-stack project with `frontend/` and `backend/` folders designed for learning **corporate Git workflows** (`pull`, `push`, feature branches, Pull Requests, and resolving merge conflicts) while two or more developers work simultaneously.

## Project Structure

```text
.
├── backend/
│   ├── package.json
│   └── server.js        # Zero-dependency Node.js REST API (port 5000)
├── frontend/
│   ├── index.html       # UI
│   ├── styles.css       # Styling
│   └── app.js           # Calls backend API at http://localhost:5000/api
├── .gitignore
└── README.md
```

## How to Run Locally

1. **Start the backend** (Terminal 1):
   ```powershell
   cd backend
   npm start
   ```
   The API runs at `http://localhost:5000`.

2. **Open the frontend** (Terminal 2, or open `frontend/index.html` in your browser):
   ```powershell
   cd frontend
   npx serve .
   ```
   *(Or simply double-click `frontend/index.html` to open it in a browser.)*

---

## Corporate Git Workflow (Working Simultaneously)

In corporate teams, developers **never push directly to `main`**. Instead, everyone works on short-lived **feature branches** and merges via **Pull Requests (PRs)**.

### 1. One-Time Setup (Host & Teammate)
- **Host** creates a remote repository on GitHub/GitLab/Bitbucket and pushes `main`:
  ```powershell
  git remote add origin <YOUR_REPO_URL>
  git branch -M main
  git push -u origin main
  ```
- **Teammate** clones the repository:
  ```powershell
  git clone <YOUR_REPO_URL>
  ```

### 2. Daily Workflow Before Starting Work
Always sync your local `main` with the remote before creating a new branch:
```powershell
git checkout main
git pull origin main
```

### 3. Create Your Own Feature Branch
Split work so each developer owns a branch (for example, Dev A works on `frontend/`, Dev B works on `backend/`):
```powershell
# Dev A
git checkout -b feature/frontend-filter

# Dev B
git checkout -b feature/backend-search
```

### 4. Make Changes, Commit, and Push
```powershell
git status
git add .
git commit -m "feat(frontend): add task filter buttons"
git push -u origin feature/frontend-filter
```

### 5. Open a Pull Request & Merge
1. Open a **Pull Request (PR)** on GitHub/GitLab from your `feature/...` branch into `main`.
2. A teammate reviews the code and approves/merges the PR.
3. After the PR is merged into `main`, both developers update their local `main`:
   ```powershell
   git checkout main
   git pull origin main
   git branch -d feature/frontend-filter
   ```

### 6. Keeping Your Branch Up to Date (If `main` Moved Ahead)
If your teammate merged a PR into `main` while you are still working on your branch:
```powershell
git checkout main
git pull origin main
git checkout feature/your-branch
git merge main
```
*(If Git reports a **merge conflict**, open the conflicted file, choose the right code between `<<<<<<<`, `=======`, and `>>>>>>>`, save, then run `git add .` and `git commit`.)*
