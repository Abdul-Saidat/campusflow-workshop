<p>
  <img src="public/assets/logos/campusflow-logo.svg" alt="CampusFlow" height="48">
</p>

# CampusFlow

CampusFlow is a coursework planner for university students. It brings tasks,
deadlines, courses, and class times into one place, with a Today-first view
for planning what to work on next.

**Live app:** [https://campusflow-workshop-puce.vercel.app/]

## Features

- **Today dashboard:** See overdue and upcoming work, today's progress, and
  the next scheduled class.
- **Tasks:** Create, edit, delete, and complete tasks. Add a course, due date
  and time, priority, notes, and subtasks.
- **Task list:** Browse tasks grouped by Overdue, Today, Next 7 days, Later,
  and Completed. Filter by course, status, and priority; sort by due date or
  priority.
- **Schedule:** View the sample Monday-to-Friday class timetable, navigate
  weeks, show the weekend, and see task deadlines and the current time. On
  smaller screens, use the seven-day picker and selected-day agenda.
- **Courses:** Review each course's weekly class times, next class, and open
  tasks, plus tasks that have no course.
- **Appearance and navigation:** Choose System, Light, or Dark appearance.
  Navigation adapts for mobile and includes a collapsible desktop sidebar.

The app starts with sample courses, classes, and tasks. Tasks and appearance
preferences are stored in this browser; there is no backend or account system.

## Warm Focus design

Warm Focus pairs soft paper-like surfaces with ink-colored text and a restrained
amber accent. Course colors help distinguish classes, while the Today-first
layout keeps the next action easy to find. Light and dark themes are available.

## Tech stack

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Motion for interface transitions
- Heroicons
- `clsx` and `tailwind-merge` for class utilities

## Run locally

Requires Node.js 20.9 or later and npm. From the project directory:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run check
npm run build
npm run start
```

## About this version

Built from the CampusFlow workshop starter with an AI coding assistant. This
README describes the features implemented in this version of the app.

## Licences and credits

- Aceternity UI components: Aceternity licence (use in end products, no redistribution as a library). See `docs/UI_RESOURCES.md`.
- Heroicons: MIT, Tailwind Labs. Figtree and Bricolage Grotesque: SIL OFL 1.1.
- Third-party skills keep their own licences (Apache-2.0 or MIT). See `docs/SKILLS_INVENTORY.md`.
- The CampusFlow logo and illustrations are original works created for this project.
