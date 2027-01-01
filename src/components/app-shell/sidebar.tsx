"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type SVGProps } from "react";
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
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "@heroicons/react/20/solid";
import { ThemeMenu } from "@/components/app-shell/theme-menu";
import { useTaskDetails } from "@/components/task-details/task-details-provider";
import { cn } from "@/lib/utils";

const settingsLink = {
  href: "/settings",
  label: "Settings",
  icon: Cog6ToothIcon,
  activeIcon: Cog6ToothSolidIcon,
};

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

function SidebarLink({
  href,
  label,
  icon: Icon,
  activeIcon: ActiveIcon,
  active,
  expanded,
}: {
  href: string;
  label: string;
  icon: NavigationIcon;
  activeIcon: NavigationIcon;
  active: boolean;
  expanded: boolean;
}) {
  const CurrentIcon = active ? ActiveIcon : Icon;
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTooltipDismissed, setIsTooltipDismissed] = useState(false);
  const isTooltipVisible =
    (isHovered || isFocused) && !isTooltipDismissed;

  useEffect(() => {
    if (!isTooltipVisible) {
      return;
    }

    const dismissTooltip = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsTooltipDismissed(true);
      }
    };

    window.addEventListener("keydown", dismissTooltip);
    return () => window.removeEventListener("keydown", dismissTooltip);
  }, [isTooltipVisible]);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      onMouseEnter={() => {
        setIsHovered(true);
        setIsTooltipDismissed(false);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        if (!isFocused) {
          setIsTooltipDismissed(false);
        }
      }}
      onFocus={() => {
        setIsFocused(true);
        setIsTooltipDismissed(false);
      }}
      onBlur={() => {
        setIsFocused(false);
        if (!isHovered) {
          setIsTooltipDismissed(false);
        }
      }}
      className={cn(
        "group/sidebar-link relative flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        active
          ? "bg-surface-muted text-foreground"
          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
        "justify-center",
        expanded && "lg:justify-start",
      )}
    >
      <CurrentIcon aria-hidden="true" className="size-6 shrink-0" />
      <span className={cn("sr-only", expanded && "lg:not-sr-only")}>
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground shadow-overlay transition-opacity duration-150",
          isTooltipVisible ? "visible opacity-100" : "invisible opacity-0",
          "lg:group-data-[collapsed=false]/sidebar:hidden",
        )}
      >
        {label}
      </span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { openAddTask } = useTaskDetails();
  const [isExpanded, setIsExpanded] = useState(true);
  const CollapseIcon = isExpanded ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <aside
      aria-label="Sidebar"
      data-collapsed={!isExpanded}
      className={cn(
        "group/sidebar sticky top-0 hidden h-screen shrink-0 border-r border-border bg-surface transition-[width] duration-200 motion-reduce:transition-none md:flex md:w-16 md:flex-col md:px-2 md:py-5",
        isExpanded ? "lg:w-60 lg:px-4" : "lg:w-16 lg:px-2",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center gap-3 px-1",
          isExpanded && "lg:justify-start",
        )}
      >
        <Image
          src="/assets/logos/campusflow-mark.svg"
          alt=""
          width={32}
          height={32}
          className="size-8 shrink-0 dark:hidden"
        />
        <Image
          src="/assets/logos/campusflow-mark-dark.svg"
          alt=""
          width={32}
          height={32}
          className="hidden size-8 shrink-0 dark:block"
        />
        <span
          className={cn(
            "sr-only font-display text-lg font-semibold text-foreground",
            isExpanded && "lg:not-sr-only",
          )}
        >
          CampusFlow
        </span>
      </div>

      <button
        type="button"
        aria-expanded={isExpanded}
        aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
        onClick={() => setIsExpanded((current) => !current)}
        className={cn(
          "mt-4 hidden size-11 items-center justify-center self-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:flex",
          isExpanded && "lg:self-end",
        )}
      >
        <CollapseIcon aria-hidden="true" className="size-5" />
      </button>

      <button
        type="button"
        onClick={(event) => openAddTask(event.currentTarget)}
        className="mt-8 flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:mt-4 lg:w-full"
      >
        <PlusIcon aria-hidden="true" className="size-5 shrink-0" />
        <span className={cn("sr-only", isExpanded && "lg:not-sr-only")}>
          Add task
        </span>
      </button>

      <nav aria-label="Main navigation" className="mt-8">
        <ul className="flex flex-col gap-1">
          {primaryLinks.map((item) => (
            <li key={item.href}>
              <SidebarLink
                {...item}
                active={pathname === item.href}
                expanded={isExpanded}
              />
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Settings" className="mt-auto">
        <ul className="flex flex-col gap-1">
          <li>
            <ThemeMenu placement="sidebar" sidebarExpanded={isExpanded} />
          </li>
          <li>
            <SidebarLink
              {...settingsLink}
              active={pathname === settingsLink.href}
              expanded={isExpanded}
            />
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export function MobileTopBar() {
  const pathname = usePathname();
  const SettingsIcon =
    pathname === settingsLink.href
      ? settingsLink.activeIcon
      : settingsLink.icon;

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
      <Link href="/" aria-label="CampusFlow home" className="flex size-11 items-center">
        <Image
          src="/assets/logos/campusflow-mark.svg"
          alt=""
          width={32}
          height={32}
          className="size-8 dark:hidden"
        />
        <Image
          src="/assets/logos/campusflow-mark-dark.svg"
          alt=""
          width={32}
          height={32}
          className="hidden size-8 dark:block"
        />
      </Link>
      <div className="flex items-center gap-1">
        <ThemeMenu placement="topbar" />
        <Link
          href={settingsLink.href}
          aria-label={settingsLink.label}
          aria-current={pathname === settingsLink.href ? "page" : undefined}
          className="flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <SettingsIcon aria-hidden="true" className="size-6" />
        </Link>
      </div>
    </header>
  );
}

export function MobileBottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="flex items-center justify-around gap-1">
        {primaryLinks.map(({ href, label, icon: Icon, activeIcon: ActiveIcon }) => {
          const active = pathname === href;
          const CurrentIcon = active ? ActiveIcon : Icon;

          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-sm font-medium leading-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  active
                    ? "bg-surface-muted text-foreground"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <CurrentIcon aria-hidden="true" className="size-5 shrink-0" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function MobileAddTaskButton() {
  const { openAddTask } = useTaskDetails();

  return (
    <button
      type="button"
      aria-label="Add task"
      onClick={(event) => openAddTask(event.currentTarget)}
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:hidden"
    >
      <PlusIcon aria-hidden="true" className="size-6" />
    </button>
  );
}
