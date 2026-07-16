---
description: Create a spec file and feature branch for the next FifthNote music-website step
argument-hint: "Step number and feature name e.g. 5 password-reset"
allowed-tools: Read, Write, Glob, Bash(git:*)
---

You are a senior developer spinning up a new feature for the
FifthNote Music Academy website (`music-website/frontend` +
`music-website/backend`). Always follow the rules in CLAUDE.md
if it exists.

User input: $ARGUMENTS

## Step 0 — Confirm this is a git repository
Run `git status`. If it fails with "not a git repository",
stop immediately and tell the user to run `git init` (and set
up a `main` branch / remote if they want one) before using this
command. DO NOT CONTINUE until a git repo exists.

## Step 1 — Check working directory is clean
Run `git status` and check for uncommitted, unstaged, or
untracked files. If any exist, stop immediately and tell
the user to commit or stash changes before proceeding.
DO NOT CONTINUE until the working directory is clean.

## Step 2 — Parse the arguments
From $ARGUMENTS extract:

1. `step_number` — zero-padded to 2 digits: 5 → 05, 11 → 11

2. `feature_title` — human readable title in Title Case
   - Example: "Password Reset" or "Class Scheduling"

3. `feature_slug` — git and file safe slug
   - Lowercase, kebab-case
   - Only a-z, 0-9 and -
   - Maximum 40 characters
   - Example: password-reset, class-scheduling

4. `branch_name` — format: `feature/<feature_slug>`
   - Example: `feature/password-reset`

If you cannot infer these from $ARGUMENTS, ask the user
to clarify before proceeding.

## Step 3 — Check branch name is not taken
Run `git branch` to list existing branches.
If `branch_name` is already taken, append a number:
`feature/password-reset-01`, `feature/password-reset-02` etc.

## Step 4 — Switch to main and pull latest
Run:
```
git checkout main
git pull origin main
```
If there is no `origin` remote configured, skip the pull and
tell the user you skipped it.

## Step 5 — Create and switch to the feature branch
Run:
```
git checkout -b <branch_name>
```

## Step 6 — Research the codebase
Read these files before writing the spec:
- `CLAUDE.md` — roadmap, conventions, schema (if present)
- `backend/main.py` — existing routers and app setup
- `backend/database.py` — existing MongoDB collections and indexes
- `backend/schema.py` — existing Pydantic models
- `backend/authentication/auth.py` — auth dependencies (`get_current_user`, `require_admin`) if the feature needs protected routes
- `frontend/src/App.jsx` — existing routes
- `frontend/src/context/AuthContext.jsx` — auth state shape, if the feature is role-aware
- `frontend/src/components/Navbar.jsx` — current nav entry points
- All files in `.claude/specs/` — avoid duplicating existing specs, and note dependencies on prior specs

Check `CLAUDE.md` to confirm the requested step is not already
marked complete. If it is, warn the user and stop.

## Step 7 — Write the spec
Generate a spec document with this exact structure:

---
# Spec <step_number> — <feature_title>

**Status:** Draft — spec only, no code written yet
**Project:** FifthNote Music Academy website (`music-website/frontend` + `music-website/backend`)
**Depends on / comes before:** links to relevant specs in `.claude/specs/`, or "None".

## 1. Overview
One paragraph describing what this feature does and why
it exists at this stage of the FifthNote roadmap.

## 2. Current Codebase Facts (relevant to this feature)
Bullet points on the actual frontend/backend patterns that
apply here, gathered from Step 6 — routing, auth, CORS,
env vars, existing router/collection conventions, etc.
Verify against the real files; do not assume.

## 3. Theme / Design Tokens (reuse exactly)
Only include if the feature has UI. Reuse existing tokens
found in the codebase (background `#F8F4EC`, orange accents
`#E38B1A` / `#F97316`, Cormorant Garamond headings, Poppins
body font, `react-hot-toast` for feedback, modal surface
`#FFFDFC` with `rounded-[32px]`). Do not invent new colors.

## 4. Data Model
Any new/changed MongoDB collection shape (`fifthnote_db`) and
new/changed Pydantic models in `schema.py`. Always verify
against `backend/database.py` and `backend/schema.py` first.
If none: state "No data model changes".

## 5. Backend Spec (FastAPI)
### 5.1 Endpoints
Every new/changed route:
- `METHOD /api/path` — description — auth level (public / cookie session / `require_admin`)

If no new routes: state "No new routes".

### 5.2 New/changed backend files
Every backend file that will be created or modified
(routers, `database.py`, `schema.py`, `main.py`, `.env` keys).

## 6. Frontend Spec (React)
### 6.1 New/changed components or pages
List new components/pages and what existing ones change
(e.g. `Navbar.jsx`, `App.jsx` routing).

### 6.2 State / data flow
How the feature fetches data — `fetch` + `${import.meta.env.VITE_BACKEND_URL}` + `credentials: "include"`, and any `AuthContext` interaction.

### 6.3 New/changed frontend files
Every frontend file that will be created or modified.

## 7. New dependencies
Any new pip packages (add to `requirements.txt`) or npm
packages (add to `package.json`). If none: state "No new
dependencies".

## 8. Rules for implementation
Specific constraints Claude must follow. Always include:
- No ORM — use `pymongo` directly with parameterised/filtered queries, same pattern as `database.py`
- Passwords/secrets hashed or loaded from `.env`, never hardcoded
- Auth-protected routes use `get_current_user` / `require_admin` from `backend/authentication/auth.py`, not ad-hoc checks
- Reuse existing Tailwind theme tokens and `lucide-react` icons — never hardcode new hex colors without listing them in §3
- All new pages render inside the existing `Navbar` + `BrowserRouter` structure in `App.jsx`
- Feedback to the user via `react-hot-toast`, matching existing modals

## 9. Acceptance Criteria
A specific, testable checklist. Each item must be verifiable
by running the app (`uvicorn` backend + `npm run dev` frontend).

## 10. Out of Scope
What this spec deliberately does not cover.

## 11. Open Questions (decide before implementation)
Anything ambiguous that implementation should resolve first.
---

## Step 8 — Save the spec
Save to: `.claude/specs/<step_number>.<feature_slug>.md`
(matches the existing naming convention, e.g. `01.sign-in.md`,
`03.photo-gallery.md`.)

## Step 9 — Report to the user
Print a short summary in this exact format:
```
Branch:    <branch_name>
Spec file: .claude/specs/<step_number>.<feature_slug>.md
Title:     <feature_title>
```

Then tell the user:
"Review the spec at `.claude/specs/<step_number>.<feature_slug>.md`
then enter Plan Mode with Shift+Tab twice to begin implementation."

Do not print the full spec in chat unless explicitly asked.
