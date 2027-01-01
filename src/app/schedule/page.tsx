import type { Metadata } from "next";
import { SchedulePageView } from "@/components/schedule/schedule-page-view";

export const metadata: Metadata = {
  title: "Schedule",
};

export default function SchedulePage() {
  return <SchedulePageView />;
}
