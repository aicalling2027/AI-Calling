"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  LogOut,
  Search,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import {
  activeDashboardHref,
  dashboardGroups,
  dashboardModules,
  dashboardNotifications,
  type DashboardModule,
  type DashboardProfile,
} from "@/content/dashboard";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type TooltipState = {
  label: string;
  detail?: string;
  top: number;
  left: number;
};

const DEFAULT_PROFILE: DashboardProfile = {
  name: "AOTMS Admin",
  email: "admin@ownai.in",
  initials: "AA",
  avatarUrl: null,
};

const TRANSITION_EASE = [0.22, 1, 0.36, 1] as const;

const EMPLOYEE_SUB_HREFS = new Set([
  "/dashboard/employees/new",
  "/dashboard/talk",
]);

/**
 * Floating glossy glassmorphism navigation sidebar matching the Glass Sidebar UI
 * reference (full-pill collapsed rail + rounded floating glass card), styled
 * with White (#FFFFFF), Orange (#FF7900), and Light (#FFF0E3) accents.
 */
export function DashboardSidebar({
  profile = DEFAULT_PROFILE,
  collapsed,
  mobileOpen,
  onToggle,
  onClose,
}: {
  profile?: DashboardProfile;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const activeHref = activeDashboardHref(pathname);

  const [query, setQuery] = React.useState("");
  const [compactItems, setCompactItems] = React.useState(true);
  const [employeesOpen, setEmployeesOpen] = React.useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const [tooltip, setTooltip] = React.useState<TooltipState | null>(null);

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const unreadAlerts = React.useMemo(
    () => dashboardNotifications.filter((item) => item.unread).length,
    [],
  );

  // Focus search input when user clicks the collapsed Search icon to expand.
  const focusSearchOnExpandRef = React.useRef(false);
  React.useEffect(() => {
    if (!collapsed && focusSearchOnExpandRef.current) {
      focusSearchOnExpandRef.current = false;
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 240);
      return () => window.clearTimeout(timer);
    }
  }, [collapsed]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchesQuery = React.useCallback(
    (item: DashboardModule) =>
      !normalizedQuery ||
      item.label.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery),
    [normalizedQuery],
  );

  const overviewItems = React.useMemo(
    () => dashboardGroups[0]?.items ?? [],
    [],
  );
  const callingItems = React.useMemo(
    () => dashboardGroups[1]?.items ?? [],
    [],
  );
  const workspaceItems = React.useMemo(
    () => dashboardGroups[2]?.items ?? [],
    [],
  );

  // Main section: Dashboard, My Employees (with nested New employee & Talk), Calling items
  const employeeParent = React.useMemo(
    () => overviewItems.find((item) => item.href === "/dashboard/employees"),
    [overviewItems],
  );
  const employeeSubItems = React.useMemo(
    () => overviewItems.filter((item) => EMPLOYEE_SUB_HREFS.has(item.href)),
    [overviewItems],
  );
  const mainDirectItems = React.useMemo(() => {
    const dashboardItem = overviewItems.find((item) => item.href === "/dashboard");
    return [
      ...(dashboardItem ? [dashboardItem] : []),
      ...callingItems,
    ].filter(matchesQuery);
  }, [overviewItems, callingItems, matchesQuery]);

  const filteredSubItems = React.useMemo(
    () => employeeSubItems.filter(matchesQuery),
    [employeeSubItems, matchesQuery],
  );
  const showEmployeeTree =
    Boolean(employeeParent) &&
    (matchesQuery(employeeParent!) || filteredSubItems.length > 0);

  const collapsedItems = React.useMemo(
    () =>
      compactItems ? dashboardModules : [...overviewItems, ...callingItems],
    [compactItems, overviewItems, callingItems],
  );

  const showWorkspace = compactItems || normalizedQuery.length > 0;

  function showTooltipForElement(
    element: HTMLElement,
    label: string,
    detail?: string,
  ) {
    if (!collapsed) {
      return;
    }
    const rect = element.getBoundingClientRect();
    setTooltip({
      label,
      detail,
      top: rect.top + rect.height / 2,
      left: rect.right + 14,
    });
  }

  function clearTooltip() {
    setTooltip(null);
  }

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    onClose();
    router.push("/");
    router.refresh();
  }

  function renderExpandedNavItem(item: DashboardModule, badgeCount?: number) {
    const active = item.href === activeHref;
    const Icon = item.icon;

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={() => {
            if (mobileOpen) {
              onClose();
            }
          }}
          aria-current={active ? "page" : undefined}
          className={cn(
            "group relative flex items-center gap-3 rounded-full px-3.5 text-[0.8125rem] font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[#FF7900]/60 focus-visible:outline-none motion-reduce:transform-none",
            compactItems ? "py-1.5" : "py-2",
            active
              ? "border border-white/80 bg-gradient-to-r from-[#FFF0E3]/85 via-white/65 to-white/40 font-semibold text-[#14202B] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_-6px_rgba(255,121,0,0.32)] hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#FF7900]/60 hover:shadow-[inset_0_1px_0_#ffffff,0_10px_22px_-6px_rgba(255,121,0,0.4)]"
              : "border border-transparent text-[#243240] hover:-translate-y-0.5 hover:scale-[1.025] hover:border-[#FF7900]/55 hover:bg-gradient-to-r hover:from-[#FFF0E3]/80 hover:via-white/65 hover:to-white/45 hover:text-[#14202B] hover:shadow-[inset_0_1px_0_#ffffff,0_8px_18px_-6px_rgba(255,121,0,0.35)]",
          )}
        >
          <Icon
            aria-hidden
            className={cn(
              "size-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
              active
                ? "text-[#FF7900]"
                : "text-[#3B4958] group-hover:text-[#FF7900]",
            )}
          />
          <span className="min-w-0 flex-1 truncate">{item.label}</span>

          {badgeCount && badgeCount > 0 ? (
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FF7900] text-[0.65rem] font-bold text-white shadow-[0_2px_8px_rgba(255,121,0,0.45)]">
              {badgeCount}
            </span>
          ) : null}
        </Link>
      </li>
    );
  }

  return (
    <>
      <div className="lg:sticky lg:top-0 lg:z-40 lg:flex lg:h-dvh lg:shrink-0 lg:items-center lg:py-4 lg:pl-4">
        <motion.aside
          id="dashboard-sidebar"
          aria-label="Dashboard"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: TRANSITION_EASE }}
          className={cn(
            "glass-sidebar fixed top-3 left-3 z-50 flex h-auto max-h-[calc(100dvh-1.5rem)] w-[17rem] max-w-[calc(100vw-1.5rem)] flex-col text-[#14202B]",
            "transition-[width,height,max-height,border-radius,translate,box-shadow] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            "lg:relative lg:inset-auto lg:max-h-[calc(100dvh-2rem)] lg:translate-x-0",
            collapsed
              ? "lg:w-[3.875rem] lg:rounded-full"
              : "rounded-[26px] lg:w-[17rem] lg:rounded-[28px]",
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-[calc(100%+1.5rem)] lg:translate-x-0",
          )}
        >
          {/* Specular glass reflection layer clipped to capsule */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          >
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/30 via-white/5 to-transparent" />
            <div className="absolute -bottom-10 -left-8 size-36 rounded-full bg-[#FFF0E3]/25 blur-2xl" />
          </div>

          {/* Floating circular chevron toggle perched on the right edge (matches reference) */}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => {
              clearTooltip();
              onToggle();
            }}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="dashboard-sidebar"
            onMouseEnter={(event) =>
              collapsed
                ? showTooltipForElement(event.currentTarget, "Expand sidebar")
                : undefined
            }
            onMouseLeave={clearTooltip}
            onFocus={(event) =>
              collapsed
                ? showTooltipForElement(event.currentTarget, "Expand sidebar")
                : undefined
            }
            onBlur={clearTooltip}
            className={cn(
              "hidden size-6 place-items-center rounded-full border border-white/80 bg-white text-[#14202B] shadow-[0_4px_14px_rgba(13,42,107,0.18)] transition-all duration-200 hover:scale-110 hover:bg-[#FF7900] hover:text-white focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none lg:absolute lg:z-20 lg:grid",
              collapsed ? "lg:top-5 lg:-right-2.5" : "lg:top-6 lg:-right-3",
            )}
          >
            {collapsed ? (
              <ChevronRight className="size-3.5" />
            ) : (
              <ChevronLeft className="size-3.5" />
            )}
          </button>

          {/* Header: Circular orange logo + title */}
          <div
            className={cn(
              "relative z-10 flex shrink-0 items-center gap-3 px-4 pt-4 pb-3",
              collapsed && "lg:flex-col lg:gap-2.5 lg:px-0 lg:pt-3.5 lg:pb-2",
            )}
          >
            <Link
              href="/dashboard"
              onClick={() => {
                clearTooltip();
                if (mobileOpen) {
                  onClose();
                }
              }}
              onMouseEnter={(event) =>
                showTooltipForElement(
                  event.currentTarget,
                  "AOTMS",
                  "Dashboard Home",
                )
              }
              onMouseLeave={clearTooltip}
              className={cn(
                "group flex min-w-0 flex-1 items-center gap-2.5 rounded-full focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none",
                collapsed && "lg:flex-none lg:justify-center",
              )}
            >
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#FF9433] via-[#FF7900] to-[#E66B00] text-sm font-bold text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.55),0_6px_16px_-2px_rgba(255,121,0,0.55)] transition-transform duration-200 group-hover:scale-105"
              >
                A
              </span>
              <span className={cn("min-w-0", collapsed && "lg:sr-only")}>
                <span className="flex items-center gap-1 truncate text-sm leading-tight font-semibold text-[#14202B]">
                  AOTMS
                  <Sparkles className="size-3 text-[#FF7900]" aria-hidden />
                </span>
                <span className="block truncate text-[0.68rem] leading-tight text-[#475569]">
                  AI calling workspace
                </span>
              </span>
            </Link>

            {/* Mobile drawer close button */}
            <button
              type="button"
              suppressHydrationWarning
              onClick={onClose}
              aria-label="Close menu"
              className="ml-auto grid size-7 shrink-0 place-items-center rounded-full border border-white/60 bg-white/30 text-[#334155] transition-colors hover:bg-[#FFF0E3] hover:text-[#FF7900] focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none lg:hidden"
            >
              <X className="size-3.5" />
            </button>

            {/* Collapsed mode circular search trigger (matches reference Image 1) */}
            {collapsed ? (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  clearTooltip();
                  focusSearchOnExpandRef.current = true;
                  onToggle();
                }}
                aria-label="Search navigation"
                onMouseEnter={(event) =>
                  showTooltipForElement(event.currentTarget, "Search")
                }
                onMouseLeave={clearTooltip}
                onFocus={(event) =>
                  showTooltipForElement(event.currentTarget, "Search")
                }
                onBlur={clearTooltip}
                className="hidden size-9 place-items-center rounded-full border border-white/55 bg-white/20 text-[#243240] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-all duration-200 hover:scale-105 hover:border-[#FF7900]/50 hover:bg-[#FFF0E3]/60 hover:text-[#FF7900] focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none lg:grid"
              >
                <Search className="size-4" />
              </button>
            ) : null}
          </div>

          {/* Expanded search pill with ⌘K badge (matches reference Image 2) */}
          <div
            className={cn(
              "relative z-10 shrink-0 px-4 pb-3",
              collapsed && "lg:hidden",
            )}
          >
            <div className="group relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#475569] transition-colors duration-200 group-focus-within:text-[#FF7900]"
              />
              <input
                ref={searchInputRef}
                type="search"
                suppressHydrationWarning
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tools"
                aria-label="Filter navigation menu"
                className="h-9 w-full rounded-full border border-white/45 bg-white/10 pr-12 pl-9 text-xs text-[#14202B] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-sm transition-all duration-200 placeholder:text-[#475569]/85 focus:border-[#FF7900]/70 focus:bg-white/25 focus:ring-2 focus:ring-[#FF7900]/20 focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear navigation search"
                  className="absolute top-1/2 right-2.5 grid size-5 -translate-y-1/2 place-items-center rounded-full text-[#475569] transition-colors hover:bg-[#FFF0E3] hover:text-[#FF7900]"
                >
                  <X className="size-3" />
                </button>
              ) : (
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md border border-white/45 bg-white/18 px-1.5 py-0.5 text-[0.6rem] font-semibold text-[#475569]"
                >
                  ⌘K
                </span>
              )}
            </div>
          </div>

          {/* Navigation area */}
          <nav
            aria-label="Modules"
            className={cn(
              "glass-sidebar-scroll relative z-10 min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-2",
              collapsed && "lg:px-0 lg:py-1",
            )}
          >
            {collapsed ? (
              /* Collapsed icon-only pill stack (matches reference Image 1) */
              <ul className="hidden flex-col items-center gap-1 lg:flex">
                {collapsedItems.map((item) => {
                  const active = item.href === activeHref;
                  const Icon = item.icon;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={clearTooltip}
                        onMouseEnter={(event) =>
                          showTooltipForElement(
                            event.currentTarget,
                            item.label,
                            active ? "Active" : undefined,
                          )
                        }
                        onMouseLeave={clearTooltip}
                        onFocus={(event) =>
                          showTooltipForElement(
                            event.currentTarget,
                            item.label,
                            active ? "Active" : undefined,
                          )
                        }
                        onBlur={clearTooltip}
                        aria-current={active ? "page" : undefined}
                        aria-label={item.label}
                        className={cn(
                          "group relative grid size-9 place-items-center rounded-full border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none motion-reduce:transform-none",
                          active
                            ? "border-white/80 bg-white/45 text-[#FF7900] shadow-[inset_0_1px_0_#ffffff,0_4px_12px_-4px_rgba(255,121,0,0.45)] hover:scale-110 hover:border-[#FF7900]/65"
                            : "border-transparent text-[#243240] hover:scale-110 hover:border-[#FF7900]/55 hover:bg-[#FFF0E3]/80 hover:text-[#FF7900] hover:shadow-[inset_0_1px_0_#ffffff,0_6px_16px_-4px_rgba(255,121,0,0.38)]",
                        )}
                      >
                        <Icon
                          aria-hidden
                          className="size-[1.05rem] transition-transform duration-200 group-hover:scale-110"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {/* Expanded navigation + mobile drawer */}
            <div className={cn(collapsed && "lg:hidden")}>
              {mainDirectItems.length === 0 &&
              !showEmployeeTree &&
              (!showWorkspace || workspaceItems.filter(matchesQuery).length === 0) ? (
                <div className="rounded-2xl border border-white/45 bg-white/20 px-3 py-5 text-center">
                  <p className="text-xs font-medium text-[#14202B]">
                    No matching pages
                  </p>
                  <p className="mt-1 text-[0.7rem] text-[#475569]">
                    Try another search keyword.
                  </p>
                </div>
              ) : (
                <>
                  {/* MAIN section */}
                  {mainDirectItems.length > 0 || showEmployeeTree ? (
                    <div className="mb-3 rounded-2xl border border-transparent p-1.5 transition-all duration-200 hover:border-white/65 hover:bg-white/20 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_8px_20px_-12px_rgba(20,32,43,0.16)]">
                      <p className="px-2.5 pb-1.5 text-[0.6rem] font-semibold tracking-[0.16em] text-[#475569] uppercase">
                        Main
                      </p>
                      <ul className="space-y-1">
                        {mainDirectItems
                          .filter((item) => item.href === "/dashboard")
                          .map((item) => renderExpandedNavItem(item))}

                        {/* My Employees collapsible tree (matches reference Image 2 Projects tree) */}
                        {showEmployeeTree && employeeParent ? (
                          <li>
                            <div className="flex items-center">
                              <Link
                                href={employeeParent.href}
                                onClick={() => {
                                  if (mobileOpen) {
                                    onClose();
                                  }
                                }}
                                aria-current={
                                  employeeParent.href === activeHref
                                    ? "page"
                                    : undefined
                                }
                                className={cn(
                                  "group flex flex-1 items-center gap-3 rounded-full px-3.5 text-[0.8125rem] font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[#FF7900]/60 focus-visible:outline-none motion-reduce:transform-none",
                                  compactItems ? "py-1.5" : "py-2",
                                  employeeParent.href === activeHref
                                    ? "border border-white/80 bg-gradient-to-r from-[#FFF0E3]/85 via-white/65 to-white/40 font-semibold text-[#14202B] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_-6px_rgba(255,121,0,0.32)] hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#FF7900]/60"
                                    : "border border-transparent text-[#243240] hover:-translate-y-0.5 hover:scale-[1.025] hover:border-[#FF7900]/55 hover:bg-gradient-to-r hover:from-[#FFF0E3]/80 hover:via-white/65 hover:to-white/45 hover:text-[#14202B] hover:shadow-[inset_0_1px_0_#ffffff,0_8px_18px_-6px_rgba(255,121,0,0.35)]",
                                )}
                              >
                                <employeeParent.icon
                                  aria-hidden
                                  className={cn(
                                    "size-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                                    employeeParent.href === activeHref
                                      ? "text-[#FF7900]"
                                      : "text-[#3B4958] group-hover:text-[#FF7900]",
                                  )}
                                />
                                <span className="truncate">
                                  {employeeParent.label}
                                </span>
                              </Link>
                              <button
                                type="button"
                                suppressHydrationWarning
                                onClick={() => setEmployeesOpen((v) => !v)}
                                aria-expanded={
                                  normalizedQuery ? true : employeesOpen
                                }
                                aria-label="Toggle employee shortcuts"
                                className="mr-1.5 grid size-6 shrink-0 place-items-center rounded-full text-[#475569] transition-colors hover:bg-white/30 hover:text-[#FF7900] focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none"
                              >
                                <ChevronDown
                                  className={cn(
                                    "size-3.5 transition-transform duration-200",
                                    (normalizedQuery ? true : employeesOpen)
                                      ? "rotate-180"
                                      : "rotate-0",
                                  )}
                                />
                              </button>
                            </div>

                            <AnimatePresence initial={false}>
                              {(normalizedQuery ? true : employeesOpen) &&
                              filteredSubItems.length > 0 ? (
                                <motion.ul
                                  initial={
                                    prefersReducedMotion
                                      ? false
                                      : { height: 0, opacity: 0 }
                                  }
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={
                                    prefersReducedMotion
                                      ? undefined
                                      : { height: 0, opacity: 0 }
                                  }
                                  transition={{
                                    duration: 0.24,
                                    ease: TRANSITION_EASE,
                                  }}
                                  className="mt-0.5 ml-5 space-y-0.5 overflow-hidden border-l border-white/55 pl-3"
                                >
                                  {filteredSubItems.map((sub) => {
                                    const subActive = sub.href === activeHref;
                                    const SubIcon = sub.icon;

                                    return (
                                      <li key={sub.href} className="relative">
                                        <span
                                          aria-hidden
                                          className="absolute top-1/2 -left-3 h-px w-2.5 bg-white/55"
                                        />
                                        <Link
                                          href={sub.href}
                                          onClick={() => {
                                            if (mobileOpen) {
                                              onClose();
                                            }
                                          }}
                                          aria-current={
                                            subActive ? "page" : undefined
                                          }
                                          className={cn(
                                            "group flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none motion-reduce:transform-none",
                                            subActive
                                              ? "border-[#FF7900]/45 bg-[#FFF0E3]/85 font-semibold text-[#14202B] shadow-[inset_0_1px_0_#ffffff,0_4px_12px_-4px_rgba(255,121,0,0.3)] hover:-translate-y-0.5 hover:scale-[1.02]"
                                              : "border-transparent text-[#334155] hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#FF7900]/50 hover:bg-gradient-to-r hover:from-[#FFF0E3]/75 hover:to-white/60 hover:text-[#14202B] hover:shadow-[inset_0_1px_0_#ffffff,0_6px_14px_-6px_rgba(255,121,0,0.3)]",
                                          )}
                                        >
                                          <SubIcon
                                            aria-hidden
                                            className={cn(
                                              "size-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                                              subActive
                                                ? "text-[#FF7900]"
                                                : "text-[#475569] group-hover:text-[#FF7900]",
                                            )}
                                          />
                                          <span className="truncate">
                                            {sub.label}
                                          </span>
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </motion.ul>
                              ) : null}
                            </AnimatePresence>
                          </li>
                        ) : null}

                        {mainDirectItems
                          .filter((item) => item.href !== "/dashboard")
                          .map((item) =>
                            renderExpandedNavItem(
                              item,
                              item.href === "/dashboard/inbound-calls"
                                ? unreadAlerts
                                : undefined,
                            ),
                          )}
                      </ul>
                    </div>
                  ) : null}

                  {/* WORKSPACE section — revealed when Compact view is turned on (or searching) */}
                  <AnimatePresence initial={false}>
                    {showWorkspace &&
                    workspaceItems.filter(matchesQuery).length > 0 ? (
                      <motion.div
                        key="workspace-section"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : { height: 0, opacity: 0 }
                        }
                        transition={{ duration: 0.28, ease: TRANSITION_EASE }}
                        className="overflow-hidden rounded-2xl border border-transparent p-1.5 transition-all duration-200 hover:border-white/65 hover:bg-white/20 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_8px_20px_-12px_rgba(20,32,43,0.16)]"
                      >
                        <p className="px-2.5 pb-1.5 text-[0.6rem] font-semibold tracking-[0.16em] text-[#475569] uppercase">
                          Workspace
                        </p>
                        <ul className="space-y-1">
                          {workspaceItems
                            .filter(matchesQuery)
                            .map((item) =>
                              renderExpandedNavItem(
                                item,
                                item.href === "/dashboard/conversations"
                                  ? 3
                                  : undefined,
                              ),
                            )}
                        </ul>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </>
              )}
            </div>
          </nav>

          {/* Bottom compact toggle + user profile row */}
          <div
            className={cn(
              "relative z-10 shrink-0 px-3 pt-2 pb-3",
              collapsed && "lg:px-0 lg:pt-2 lg:pb-3.5",
            )}
          >
            {/* Compact view switch (matches Night mode switch row in reference Image 2) */}
            <div
              className={cn(
                "mb-2 flex items-center justify-between px-3.5 py-1.5",
                collapsed && "lg:hidden",
              )}
            >
              <span className="text-xs font-medium text-[#243240]">
                Compact view
              </span>
              <button
                type="button"
                role="switch"
                suppressHydrationWarning
                aria-checked={compactItems}
                aria-label="Toggle compact view and show all workspace items"
                onClick={() => setCompactItems((value) => !value)}
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none",
                  compactItems
                    ? "border-[#FF7900] bg-[#FF7900] shadow-[0_2px_10px_rgba(255,121,0,0.4)]"
                    : "border-white/70 bg-white/35",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none block size-3.5 rounded-full bg-white shadow-sm transition-transform duration-200",
                    compactItems ? "translate-x-[1.125rem]" : "translate-x-0.5",
                  )}
                />
              </button>
            </div>

            {/* Profile quick actions popup when ChevronsUpDown clicked */}
            <AnimatePresence>
              {!collapsed && profileMenuOpen ? (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 4 }
                  }
                  transition={{ duration: 0.16 }}
                  className="mb-2 space-y-1 rounded-2xl border border-white/60 bg-white/35 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md"
                >
                  <Link
                    href="/account"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      if (mobileOpen) {
                        onClose();
                      }
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#14202B] transition-colors hover:bg-[#FFF0E3]/80 hover:text-[#FF7900]"
                  >
                    <UserRound className="size-3.5" />
                    Your account
                  </Link>
                  <Link
                    href="/"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      if (mobileOpen) {
                        onClose();
                      }
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#14202B] transition-colors hover:bg-[#FFF0E3]/80 hover:text-[#FF7900]"
                  >
                    <ArrowLeft className="size-3.5" />
                    Back to site
                  </Link>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => void handleSignOut()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium text-[#14202B] transition-colors hover:bg-[#FFF0E3]/80 hover:text-[#FF7900]"
                  >
                    <LogOut className="size-3.5" />
                    Sign out
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Profile row (matches Daniyal @clevr_ai + ⌃⌄ in reference Image 2) */}
            <div
              className={cn(
                "flex items-center gap-2.5 border-t border-white/40 px-2 pt-3",
                collapsed && "lg:justify-center lg:border-t-0 lg:px-0 lg:pt-1",
              )}
            >
              <Link
                href="/account"
                onClick={() => {
                  clearTooltip();
                  if (mobileOpen) {
                    onClose();
                  }
                }}
                onMouseEnter={(event) =>
                  showTooltipForElement(
                    event.currentTarget,
                    profile.name,
                    profile.email || "Online",
                  )
                }
                onMouseLeave={clearTooltip}
                onFocus={(event) =>
                  showTooltipForElement(
                    event.currentTarget,
                    profile.name,
                    profile.email || "Online",
                  )
                }
                onBlur={clearTooltip}
                aria-label={
                  collapsed ? `Account: ${profile.name}` : undefined
                }
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none lg:flex-none lg:flex-1"
              >
                <span className="relative mx-auto shrink-0 lg:mx-0">
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      className="size-9 rounded-full border border-white/75 object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-9 place-items-center rounded-full border border-white/75 bg-[#14202B] text-xs font-semibold tracking-wide text-[#FFF0E3] uppercase shadow-sm"
                    >
                      {profile.initials}
                    </span>
                  )}
                </span>

                <span className={cn("min-w-0 flex-1", collapsed && "lg:sr-only")}>
                  <span className="block truncate text-xs font-semibold text-[#14202B]">
                    {profile.name}
                  </span>
                  <span className="block truncate text-[0.68rem] text-[#475569]">
                    {profile.email || "Online"}
                  </span>
                </span>
              </Link>

              {!collapsed ? (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-expanded={profileMenuOpen}
                  aria-label="Toggle account actions"
                  className="grid size-7 shrink-0 place-items-center rounded-full text-[#475569] transition-colors hover:bg-white/30 hover:text-[#FF7900] focus-visible:ring-2 focus-visible:ring-[#FF7900] focus-visible:outline-none"
                >
                  <ChevronsUpDown className="size-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </motion.aside>
      </div>

      {/* Floating glass tooltip for collapsed icon rail */}
      <AnimatePresence>
        {collapsed && tooltip ? (
          <motion.div
            key={tooltip.label}
            role="tooltip"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, x: -6, scale: 0.96 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -4, scale: 0.97 }
            }
            transition={{ duration: 0.16, ease: TRANSITION_EASE }}
            style={{ top: tooltip.top, left: tooltip.left }}
            className="glass-sidebar-tooltip pointer-events-none fixed z-[70] hidden -translate-y-1/2 items-center gap-2 rounded-full px-3 py-1.5 whitespace-nowrap lg:flex"
          >
            <span className="text-xs font-medium text-[#14202B]">
              {tooltip.label}
            </span>
            {tooltip.detail ? (
              <span className="rounded-full bg-[#FFF0E3] px-1.5 py-0.5 text-[0.65rem] font-semibold text-[#FF7900]">
                {tooltip.detail}
              </span>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
