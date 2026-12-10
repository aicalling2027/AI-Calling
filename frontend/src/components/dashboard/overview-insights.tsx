import { Lightbulb } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { managerInsights } from "@/content/dashboard-overview";

/**
 * "Manager insights" (PRD Dashboard K). These are rule-based observations for
 * now; the AI-generated version arrives with the analytics API.
 */
export function OverviewInsights({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Manager insights</CardTitle>
        <CardDescription>
          What changed this month and where to look next.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {managerInsights.map((insight) => (
          <div
            key={insight.id}
            className="flex items-start gap-3 rounded-xl border border-white/70 bg-[#EFF6FF]/65 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-all duration-200 hover:border-[#185ADB]/35 hover:bg-[#DFE8FC]/75"
          >
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-[#DFE8FC] text-[#185ADB] ring-1 ring-[#185ADB]/20">
              <Lightbulb aria-hidden className="size-3.5" />
            </span>
            <p className="text-xs leading-relaxed text-ink-soft">
              {insight.text}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
