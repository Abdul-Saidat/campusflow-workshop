import type { Metadata } from "next";
import { TodayDashboard } from "@/components/dashboard/today-dashboard";

export const metadata: Metadata = {
  title: { absolute: "Today · CampusFlow" },
};

export default function Home() {
  return <TodayDashboard  />;
}
