import type { ClassSession, Course, Task } from "@/types";

export const sampleCourses: Course[] = [
  {
    id: "csc-101",
    code: "CSC 101",
    title: "Introduction to Computer Science",
    color: 1,
  },
  {
    id: "mth-101",
    code: "MTH 101",
    title: "Elementary Mathematics I",
    color: 2,
  },
  {
    id: "phy-101",
    code: "PHY 101",
    title: "Mechanics and Properties of Matter",
    color: 3,
  },
  {
    id: "chm-101",
    code: "CHM 101",
    title: "General Chemistry",
    color: 4,
  },
  {
    id: "gst-101",
    code: "GST 101",
    title: "Use of English and Communication Skills",
    color: 5,
  },
];

export const sampleClassSessions: ClassSession[] = [
  {
    id: "session-csc-101-mon",
    courseId: "csc-101",
    weekday: 1,
    start: "08:00",
    end: "10:00",
    location: "Faculty of Science Lecture Theatre 1",
    kind: "lecture",
  },
  {
    id: "session-mth-101-mon",
    courseId: "mth-101",
    weekday: 1,
    start: "11:00",
    end: "13:00",
    location: "New Science Complex, Lecture Hall 2",
    kind: "lecture",
  },
  {
    id: "session-phy-101-tue",
    courseId: "phy-101",
    weekday: 2,
    start: "09:00",
    end: "11:00",
    location: "Physical Sciences Lecture Room",
    kind: "lecture",
  },
  {
    id: "session-gst-101-tue",
    courseId: "gst-101",
    weekday: 2,
    start: "13:00",
    end: "15:00",
    location: "Main Auditorium",
    kind: "lecture",
  },
  {
    id: "session-csc-101-wed",
    courseId: "csc-101",
    weekday: 3,
    start: "10:00",
    end: "12:00",
    location: "ICT Centre Computer Laboratory",
    kind: "lab",
  },
  {
    id: "session-chm-101-wed",
    courseId: "chm-101",
    weekday: 3,
    start: "13:00",
    end: "15:00",
    location: "Faculty of Science Chemistry Laboratory",
    kind: "lab",
  },
  {
    id: "session-mth-101-thu",
    courseId: "mth-101",
    weekday: 4,
    start: "08:00",
    end: "10:00",
    location: "Science Complex Lecture Theatre 3",
    kind: "lecture",
  },
  {
    id: "session-gst-101-thu",
    courseId: "gst-101",
    weekday: 4,
    start: "11:00",
    end: "13:00",
    location: "University Library Seminar Room",
    kind: "tutorial",
  },
  {
    id: "session-phy-101-fri",
    courseId: "phy-101",
    weekday: 5,
    start: "09:00",
    end: "11:00",
    location: "Physical Sciences Laboratory",
    kind: "lab",
  },
  {
    id: "session-csc-101-fri",
    courseId: "csc-101",
    weekday: 5,
    start: "12:00",
    end: "13:00",
    location: "Computer Science Block, Tutorial Room",
    kind: "tutorial",
  },
];

function addHours(date: Date, hours: number): string {
  return new Date(date.getTime() + hours * 60 * 60 * 1000).toISOString();
}

function addHoursToday(date: Date, hours: number): string {
  const due = new Date(date.getTime() + hours * 60 * 60 * 1000);
  const endOfDay = new Date(date.getTime());
  endOfDay.setHours(23, 59, 59, 999);

  return new Date(Math.min(due.getTime(), endOfDay.getTime())).toISOString();
}

function atTimeOnDay(date: Date, daysFromNow: number, hour: number): string {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + daysFromNow);
  result.setHours(hour, 0, 0, 0);
  return result.toISOString();
}

export function createSampleTasks(now: Date): Task[] {
  return [
    {
      id: "task-csc-variables",
      title: "Review variables and data types",
      courseId: "csc-101",
      due: addHours(now, -5),
      priority: "medium",
      notes: "Revise the lecture examples before the next programming practical.",
      subtasks: [
        { id: "subtask-csc-variables-1", title: "Review lecture notes", done: true },
        { id: "subtask-csc-variables-2", title: "Try the practice questions", done: false },
      ],
      completedAt: null,
    },
    {
      id: "task-mth-functions",
      title: "Complete functions problem set",
      courseId: "mth-101",
      due: addHours(now, -2),
      priority: "high",
      notes: "Show each step of the working in your notebook.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-gst-reading",
      title: "Read the passage for communication skills",
      courseId: "gst-101",
      due: addHoursToday(now, 2),
      priority: "low",
      notes: "Note the main argument and unfamiliar vocabulary.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-chm-equations",
      title: "Balance the introductory chemistry equations",
      courseId: "chm-101",
      due: addHoursToday(now, 4),
      priority: "medium",
      notes: "Complete questions 1–8 from the tutorial sheet.",
      subtasks: [
        { id: "subtask-chm-equations-1", title: "Balance questions 1–4", done: false },
        { id: "subtask-chm-equations-2", title: "Check atom counts", done: false },
      ],
      completedAt: null,
    },
    {
      id: "task-phy-motion",
      title: "Solve the uniform motion exercises",
      courseId: "phy-101",
      due: atTimeOnDay(now, 1, 16),
      priority: "high",
      notes: "Bring your calculations to the tutorial for discussion.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-csc-flowchart",
      title: "Draw a flowchart for the marks calculator",
      courseId: "csc-101",
      due: atTimeOnDay(now, 2, 17),
      priority: "medium",
      notes: "Include input validation and the pass/fail decision.",
      subtasks: [
        { id: "subtask-csc-flowchart-1", title: "List inputs and outputs", done: true },
        { id: "subtask-csc-flowchart-2", title: "Draw decision branches", done: false },
      ],
      completedAt: null,
    },
    {
      id: "task-gst-paragraph",
      title: "Draft a paragraph on responsible technology use",
      courseId: "gst-101",
      due: atTimeOnDay(now, 3, 18),
      priority: "low",
      notes: "Keep it focused and support the main point with an example.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-campus-printing",
      title: "Print the course registration slip",
      courseId: null,
      due: atTimeOnDay(now, 4, 15),
      priority: "low",
      notes: "Use the student portal, then print a copy at the ICT Centre.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-csc-long-assignment",
      title:
        "Prepare a complete annotated walkthrough of the first programming assignment, including the problem analysis, algorithm design, pseudocode, flowchart, test cases for normal and unusual inputs, and a short reflection on how each stage helped improve the final solution",
      courseId: "csc-101",
      due: atTimeOnDay(now, 6, 17),
      priority: "high",
      notes: "Break the work into stages and test the program before submitting.",
      subtasks: [
        { id: "subtask-csc-long-1", title: "Analyse the assignment prompt", done: false },
        { id: "subtask-csc-long-2", title: "Write pseudocode", done: false },
        { id: "subtask-csc-long-3", title: "Test normal and edge cases", done: false },
      ],
      completedAt: null,
    },
    {
      id: "task-phy-lab-report",
      title: "Write up the mechanics practical",
      courseId: "phy-101",
      due: atTimeOnDay(now, 10, 17),
      priority: "medium",
      notes: "Include the results table, units, and a brief conclusion.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-chm-periodic-table",
      title: "Make a periodic table revision sheet",
      courseId: "chm-101",
      due: atTimeOnDay(now, 14, 17),
      priority: "low",
      notes: "Focus on the first twenty elements and their symbols.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "task-gst-notes",
      title: "Organise notes from the first GST lecture",
      courseId: "gst-101",
      due: addHours(now, 3),
      priority: "low",
      notes: "Group the key terms together for a quick review.",
      subtasks: [],
      completedAt: now.toISOString(),
    },
  ];
}
