import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Schedule",
};

export default function SchedulePage() {
  return (
    <>
      <h1 className="text-4xl font-semibold">Schedule</h1>
      <p className="max-w-prose text-muted-foreground">
        See your week clearly and make space for what matters.
      </p>
    </>
  );
}
