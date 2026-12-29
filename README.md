[![Daymark, an interactive 24-hour planner](cover.svg)](https://davindoucet.com/daymark/)

[**Open Daymark ↗**](https://davindoucet.com/daymark/) · [Portfolio](https://davindoucet.com/) · [Planner source](frontend/public/daymark/)

## Plan the day on a dial

Hover over a band to see its task, drag it to another time, or select an empty gap. A move that would overlap another task snaps back. The agenda offers the same editing controls without dragging.

Try **My planner** and enter `Gym tomorrow at 6pm for 45m`. Add `Read for 30m` to find an opening. Export the selected day as a calendar file. **Example** keeps its own temporary schedule.

## How it works

The [time engine](frontend/public/daymark/time.js) parses a small set of English time expressions. It searches 15-minute slots between 08:00 and 20:00. Two adjacent blocks can share an endpoint. Blocks may end at midnight but cannot span two dates.

The [dial](frontend/public/daymark/app.js) converts pointer angles to minutes, previews conflicts during a drag, and commits a move on release. Calendar exports use local wall times, escaped event titles and UTF-8 line folding.

Open [the standalone page](frontend/public/daymark/index.html) locally or run `node daymark.test.cjs` to check scheduling, date boundaries and calendar export. No install is required for this version. Personal tasks stay in the current browser's local storage. Clearing site data removes them.

## Full-stack calendar

The original calendar remains available separately. It uses React, TypeScript and FullCalendar with an Express API and SQLite. Daymark is accessible from its header and runs independently of its database.

| Component | Location |
| --- | --- |
| React calendar and daily planning | [frontend/src](frontend/src/) |
| Task and calendar endpoints | [backend/src/routes](backend/src/routes/) |
| Scheduling services | [backend/src/services](backend/src/services/) |
| Shared types | [shared](shared/) |

Install dependencies with `npm install` at the project root. Run `npm run dev` for local development. The frontend defaults to port 3000 and the API to 5001. The standalone export is a one-way calendar file, not a two-way sync.
