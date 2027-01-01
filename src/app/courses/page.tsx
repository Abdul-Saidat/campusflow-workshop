import type { Metadata } from "next";
import { CoursesPageView } from "@/components/courses/courses-page-view";

export const metadata: Metadata = {
  title: "Courses",
};

export default function CoursesPage() {
  return <CoursesPageView />;
}
