import { Meter } from "@/components/common/meter";
import { formatCurrency, formatPercent, toDateInput } from "@/lib/format";
import { formatDayLong } from "@/lib/month-grid";
import type { CalendarEvent } from "./types";

/** When and who, then what the event cost against each category's budget. */
export function EventDetails({
  event,
  categoryBudgets,
}: {
  event: CalendarEvent;
  categoryBudgets: Record<string, number>;
}) {
  const categorized = event.byCategory.reduce((s, c) => s + c.amount, 0);
  const uncategorized = event.total - categorized;
  const facts = [
    formatDayLong(toDateInput(event.date)),
    event.time,
    event.weekNumber != null ? `Week ${event.weekNumber}` : null,
  ].filter(Boolean);
  const tags = [
    event.eventType,
    event.audience,
    event.isInformational ? "Informational" : null,
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="space-y-1 text-muted-foreground">
        <p>{facts.join(" · ")}</p>
        {tags.length > 0 && <p>{tags.join(" · ")}</p>}
      </div>
      <div>
        <p className="eyebrow">Spent</p>
        <p className="mt-1 font-heading text-2xl font-medium tracking-[-0.03em]">
          {formatCurrency(event.total)}
        </p>
      </div>
      {event.total === 0 && (
        <p className="text-muted-foreground">
          No expenses or reimbursements are tagged to this event.
        </p>
      )}
      {event.byCategory.map((c) => {
        const budget = categoryBudgets[c.name] ?? 0;
        return (
          <div key={c.name} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-medium">{c.name}</span>
              <span className="tabular-nums">{formatCurrency(c.amount)}</span>
            </div>
            {budget > 0 && (
              <>
                <Meter value={c.amount} max={budget} />
                <p className="text-xs text-muted-foreground">
                  {formatPercent((c.amount / budget) * 100)} of the category&apos;s{" "}
                  {formatCurrency(budget)} semester budget
                </p>
              </>
            )}
          </div>
        );
      })}
      {uncategorized > 0.005 && (
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-muted-foreground">No category</span>
          <span className="tabular-nums">{formatCurrency(uncategorized)}</span>
        </div>
      )}
    </div>
  );
}
