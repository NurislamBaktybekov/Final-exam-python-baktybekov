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
- `supabase_schema.sql` — database tables and demo RLS policies

## Run locally
Open `index.html` in a browser. The app works immediately in local mode; data is saved in that browser.

## Connect Supabase
1. Create a project at https://supabase.com.
2. Open SQL Editor and run all SQL from `supabase_schema.sql`.
3. Paste your Supabase Project URL and **anon/public** key into the `config` object near the top of `app.js`.
4. Save and push the updated `app.js`. Never use the `service_role` key in frontend code.

The demo RLS policies permit anonymous access for this exam project. They are not suitable for a production library with private reader data.

## Deploy with GitHub Pages
1. In repository Settings → Pages, choose Deploy from a branch, `main`, `/ (root)`, then Save.
2. Wait for deployment and open the published URL in a private/incognito window.

**Live URL (after Pages is enabled):** https://nurislambaktybekov.github.io/Final-exam-python-baktybekov/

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
- `supabase_schema.sql` → database tables and Row Level Security policies

## AI log (fill in with your real exam prompts)
1. Prompt: “Build a responsive Library Tracker with books, members, loans and a waiting list.”
2. Prompt: “Keep all business rules in a separate logic.js and create five self-tests.”
3. Prompt: “Add Supabase tables, RLS policies and a Cyber Neon design.”
4. AI mistake / correction: Use only the anon/public key in browser code; never expose the `service_role` key.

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
