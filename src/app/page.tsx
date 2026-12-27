import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Today · CampusFlow" },
};

/**
 * Starter placeholder. This is NOT the CampusFlow dashboard.
 * The application UI is built during the workshop — start with step 1.1 in prompts/BUILD_PROMPTS.md.
 */
export default function Home() {
  return (
    <>
      <Image
        src="/assets/logos/campusflow-logo.svg"
        alt="CampusFlow"
        width={334}
        height={64}
        priority
        className="h-10 w-auto self-start dark:hidden"
      />
      <Image
        src="/assets/logos/campusflow-logo-dark.svg"
        alt="CampusFlow"
        width={334}
        height={64}
        priority
        className="hidden h-10 w-auto self-start dark:block"
      />
      <h1 className="font-display text-4xl font-semibold">
        CampusFlow
      </h1>
      <p className="max-w-prose text-muted-foreground">
        This repository holds the tools, research and assets you need to build
        CampusFlow. Open <code className="font-mono text-sm">prompts/BUILD_PROMPTS.md</code>{" "}
        and work through the steps in order.
      </p>
    </>
  );
}
