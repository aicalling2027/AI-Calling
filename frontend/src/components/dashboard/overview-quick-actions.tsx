import Link from "next/link";

import { quickActions } from "@/content/dashboard-overview";

/** Shortcuts to the modules that actually start work (PRD Dashboard A). */
export function OverviewQuickActions() {
  return (
    <nav aria-label="Quick actions" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-[0.65rem] font-semibold tracking-[0.12em] text-ink-soft uppercase">
        Quick actions
      </span>
      {quickActions.map((action) => (
        <Link
          key={action.id}
          href={action.href}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/55 px-3 py-1.5 text-xs font-medium text-[#334155] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-white/75 backdrop-blur-md transition-all duration-200 ring-inset hover:-translate-y-0.5 hover:bg-[#DFE8FC]/85 hover:text-[#14202B] hover:ring-[#185ADB]/40 hover:shadow-[inset_0_1px_0_#ffffff,0_8px_18px_-6px_rgba(24,90,219,0.25)]"
        >
          <action.icon aria-hidden className="size-3.5 text-[#185ADB]" />
          {action.label}
        </Link>
      ))}
    </nav>
  );
}
