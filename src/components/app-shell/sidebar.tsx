"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import {
  AcademicCapIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  Cog6ToothIcon,
  HomeIcon,
} from "@heroicons/react/24/outline";
import {
  AcademicCapIcon as AcademicCapSolidIcon,
  CalendarDaysIcon as CalendarDaysSolidIcon,
  CheckCircleIcon as CheckCircleSolidIcon,
  Cog6ToothIcon as Cog6ToothSolidIcon,
  HomeIcon as HomeSolidIcon,
} from "@heroicons/react/24/solid";
import { PlusIcon } from "@heroicons/react/20/solid";
import { cn } from "@/lib/utils";

type NavigationIcon = ComponentType<SVGProps<SVGSVGElement>>;

const primaryLinks: {
  href: string;
  label: string;
  icon: NavigationIcon;
  activeIcon: NavigationIcon;
}[] = [
  {
    href: "/",
    label: "Today",
    icon: HomeIcon,
    activeIcon: HomeSolidIcon,
  },
  {
    href: "/tasks",
    label: "Tasks",
    icon: CheckCircleIcon,
    activeIcon: CheckCircleSolidIcon,
  },
  {
    href: "/schedule",
    label: "Schedule",
    icon: CalendarDaysIcon,
    activeIcon: CalendarDaysSolidIcon,
  },
  {
    href: "/courses",
    label: "Courses",
    icon: AcademicCapIcon,
    activeIcon: AcademicCapSolidIcon,
  },
];

const settingsLink = {
  href: "/settings",
  label: "Settings",
  icon: Cog6ToothIcon,
  activeIcon: Cog6ToothSolidIcon,
};

function SidebarLink({
  href,
  label,
  icon: Icon,
  activeIcon: ActiveIcon,
  active,
}: {
  href: string;
  label: string;
  icon: NavigationIcon;
  activeIcon: NavigationIcon;
  active: boolean;
}) {
  const CurrentIcon = active ? ActiveIcon : Icon;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        active
          ? "bg-surface-muted text-foreground"
          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
        "justify-center lg:justify-start",
      )}
    >
      <CurrentIcon aria-hidden="true" className="size-6 shrink-0" />
      <span className="sr-only lg:not-sr-only">{label}</span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Sidebar"
      className="sticky top-0 hidden h-screen shrink-0 border-r border-border bg-surface md:flex md:w-16 md:flex-col md:px-2 md:py-5 lg:w-60 lg:px-4"
    >
      <div className="flex items-center justify-center gap-3 px-1 lg:justify-start">
        <Image
          src="/assets/logos/campusflow-mark.svg"
          alt=""
          width={32}
          height={32}
          priority
          className="size-8 shrink-0"
        />
        <span className="sr-only font-display text-lg font-semibold text-foreground lg:not-sr-only">
          CampusFlow
        </span>
      </div>

      <button
        type="button"
        className="mt-8 flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:w-full"
      >
        <PlusIcon aria-hidden="true" className="size-5 shrink-0" />
        <span className="sr-only lg:not-sr-only">Add task</span>
      </button>

      <nav aria-label="Main navigation" className="mt-8">
        <ul className="flex flex-col gap-1">
          {primaryLinks.map((item) => (
            <li key={item.href}>
              <SidebarLink
                {...item}
                active={pathname === item.href}
              />
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Settings" className="mt-auto">
        <SidebarLink
          {...settingsLink}
          active={pathname === settingsLink.href}
        />
      </nav>
    </aside>
  );
}
