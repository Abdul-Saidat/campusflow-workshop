export type Course = {
  id: string;
  code: string;
  title: string;
  color: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
};

export type Task = {
  id: string;
  title: string;
  courseId: string | null;
  due: string;
  priority: "low" | "medium" | "high";
  notes: string;
  subtasks: { id: string; title: string; done: boolean }[];
  completedAt: string | null;
};

export type ClassSession = {
  id: string;
  courseId: string;
  weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  start: string;
  end: string;
  location: string;
  kind: "lecture" | "lab" | "tutorial";
};
