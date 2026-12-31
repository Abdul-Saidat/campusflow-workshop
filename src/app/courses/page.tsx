import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Courses",
};

export default function CoursesPage() {
  return (
    <>
      <h1 className="text-4xl font-semibold">Courses</h1>
      <p className="max-w-prose text-muted-foreground">
        Keep your courses together as the semester takes shape.
      </p>
    </>
  );
}
