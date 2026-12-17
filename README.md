# Library Tracker — Nurislam Baktybekov

A responsive school library management app with a Cyber Neon visual theme and a History book collection.

## Project card
- **Student:** Nurislam Baktybekov
- **Project:** 3 — Library Tracker
- **Theme:** Cyber Neon (dark interface, green accent)
- **Data topic:** History
- **Special rule:** Waiting list when no copy is free

## Features
- Add books (title, author, number of copies) and readers.
- Search books by title or author; search readers by name.
- Borrow and return books; due date is 14 days after borrowing.
- A reader can have at most 3 active loans.
- Borrowing is blocked when no copy is free.
- If all copies are borrowed, a reader can join the waiting list.
- The queue is ordered by request time; the next waiting reader is highlighted when a copy becomes available.
- Overdue loans are highlighted in red.
- Local mode uses browser localStorage. Supabase can be enabled with the setup below.
- Five self-tests are available in `tests.html`.

## Files
- `index.html` — app interface
- `style.css` — responsive Cyber Neon styling
- `app.js` — UI, data operations, rendering
- `logic.js` — pure business rules only
- `tests.html` — 5 self-tests
- `supabase.sql` — database tables and demo RLS policies
- `config.example.js` — Supabase configuration template

## Run locally
Open `index.html` in a browser. The app works immediately in local mode; data is saved in that browser.

## Connect Supabase
1. Create a project at https://supabase.com.
2. Open SQL Editor and run all SQL from `supabase.sql`.
3. Copy `config.example.js` to `config.js`.
4. Add your Supabase Project URL and the **anon/public** key to `config.js`.
5. Add `<script src="config.js"></script>` before `app.js` in `index.html` (after the Supabase CDN script).
6. Commit and push. Never use the `service_role` key in frontend code.

The demo RLS policies permit anonymous access for this exam project. They are not suitable for a production library with private reader data.

## Deploy with GitHub Pages
1. Create a **public** GitHub repository named `final-exam-baktybekov`.
2. Upload the project files to the repository root.
3. In repository Settings → Pages, choose Deploy from a branch, `main`, `/ (root)`, then Save.
4. Wait for deployment and open the published URL in a private/incognito window.
5. Put the live URL in this README and submit both the repository and live URL in Moodle.

## Self-tests
Open `tests.html`. The page checks:
1. 14-day due date calculation
2. No borrowing without an available copy
3. Three-active-loan limit
4. First-in-line waiting queue selection
5. Overdue detection

## Concept map
- `index.html` → page structure, tabs, forms and panels
- `style.css` → Cyber Neon colors, responsive layout, mobile styles
- `app.js` → event handlers, rendering, localStorage/Supabase persistence
- `logic.js` → loan limits, available copies, due dates, overdue rules, waiting queue
- `tests.html` → five automated checks for `logic.js`
- `supabase.sql` → database tables and Row Level Security policies

## AI log (fill in with your real exam prompts)
1. Prompt: “Build a responsive Library Tracker with books, members, loans and a waiting list.”
2. Prompt: “Keep all business rules in a separate logic.js and create five self-tests.”
3. Prompt: “Add Supabase tables, RLS policies and a Cyber Neon design.”
4. AI mistake / correction: Verify Supabase config script order and test the live site in a private window. Replace this line with the actual mistake you encounter.

## Suggested commit plan
Make at least 8 meaningful commits during the exam, for example:
1. `Initial project structure`
2. `Add Cyber Neon layout`
3. `Implement book catalog`
4. `Add reader management`
5. `Implement borrowing and returns`
6. `Add waiting list rule`
7. `Connect Supabase database`
8. `Add self tests and documentation`
9. For the teacher's requested change, start the message with `CHANGE:`
