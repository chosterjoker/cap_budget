"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, formatPercent } from "@/lib/format";
import { createExpense, type ExpenseInput } from "@/actions/expenses";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ExpenseForm } from "@/components/budget/expense-form";
import { Meter } from "@/components/common/meter";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { PaymentMethod } from "@prisma/client";

type Category = { id: string; name: string; allocatedAmount: number };
type Week = { id: string; weekNumber: number; label: string | null; startDate: Date };

const RANGE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});
function weekRange(startDate: Date) {
  const end = new Date(startDate);
  end.setUTCDate(end.getUTCDate() + 6);
  return `${RANGE_FMT.format(new Date(startDate))}–${RANGE_FMT.format(end)}`;
}

// Frozen left columns: each left offset = cumulative width of the columns before it.
const FROZEN = {
  cat: "sticky left-0 z-10 w-40 min-w-40",
  budget: "sticky left-40 z-10 w-28 min-w-28",
  spent: "sticky left-[272px] z-10 w-28 min-w-28",
  pct: "sticky left-[384px] z-10 w-24 min-w-24 border-r",
};

type Row = {
  category: Category;
  weekAmounts: number[];
  spent: number;
  remaining: number;
  percentRemaining: number;
};

export function BudgetGrid({
  semesterId,
  readOnly,
  weeks,
  rows,
  weekTotals,
  totalBudget,
  totalSpent,
  totalRemaining,
  percentRemaining,
  paymentMethods,
}: {
  semesterId: string;
  readOnly: boolean;
  weeks: Week[];
  rows: Row[];
  weekTotals: number[];
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  percentRemaining: number;
  paymentMethods: { value: PaymentMethod; label: string }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<{
    categoryId: string;
    weekId?: string;
  } | null>(null);

  async function handleSave(data: ExpenseInput) {
    try {
      await createExpense({ semesterId, ...data });
      toast.success("Expense added");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Failed to add expense");
    }
  }

  // Severity of a category's remaining budget, on the same status scale the
  // dashboard meters use.
  function cellColor(percent: number) {
    if (percent < 0) return "bg-danger-muted font-semibold text-danger-fg";
    if (percent < 20) return "bg-danger-muted text-danger-fg";
    if (percent < 40) return "bg-warning-muted text-warning-fg";
    return "";
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-64 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-medium tabular-nums">
              {formatCurrency(totalSpent)}
            </span>
            <span className="text-muted-foreground">
              of {formatCurrency(totalBudget)} spent
            </span>
            <span
              className={cn(
                "ml-auto tabular-nums",
                totalRemaining < 0 ? "text-danger-fg" : "text-muted-foreground"
              )}
            >
              {formatCurrency(totalRemaining)} left (
              {formatPercent(percentRemaining)})
            </span>
          </div>
          <Meter
            className="mt-2"
            value={totalSpent}
            max={totalBudget}
            tone={
              totalRemaining < 0
                ? "danger"
                : percentRemaining < 15
                  ? "warning"
                  : "accent"
            }
          />
        </div>
        {!readOnly && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button onClick={() => setSelected(null)} size="sm">
                  Add expense
                </Button>
              }
            />
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add expense</DialogTitle>
              </DialogHeader>
              <ExpenseForm
                categories={rows.map((r) => r.category)}
                weeks={weeks}
                paymentMethods={paymentMethods}
                defaults={selected ?? undefined}
                onSave={handleSave}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="surface overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-xs font-medium text-muted-foreground">
              <th className={cn(FROZEN.cat, "bg-muted px-3 py-2 text-left font-medium")}>
                Category
              </th>
              <th className={cn(FROZEN.budget, "bg-muted px-2 py-2 text-right")}>Budget</th>
              <th className={cn(FROZEN.spent, "bg-muted px-2 py-2 text-right")}>Spent</th>
              <th className={cn(FROZEN.pct, "bg-muted px-2 py-2 text-right")}>% Left</th>
              {weeks.map((w) => (
                <th key={w.id} className="min-w-[84px] px-2 py-2 text-right align-bottom">
                  <div>W{w.weekNumber}</div>
                  <div className="text-[10px] font-normal text-muted-foreground">
                    {weekRange(w.startDate)}
                  </div>
                  {w.label && (
                    <div className="text-[10px] font-normal text-muted-foreground">
                      {w.label}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.category.id} className="border-b hover:bg-muted/30">
                <td className={cn(FROZEN.cat, "bg-card px-3 py-2 font-medium")}>
                  {row.category.name}
                </td>
                <td className={cn(FROZEN.budget, "bg-card px-2 py-2 text-right tabular-nums")}>
                  {formatCurrency(row.category.allocatedAmount)}
                </td>
                <td className={cn(FROZEN.spent, "bg-card px-2 py-2 text-right tabular-nums")}>
                  {formatCurrency(row.spent)}
                </td>
                <td
                  className={cn(
                    FROZEN.pct,
                    "bg-card px-2 py-2 text-right tabular-nums",
                    cellColor(row.percentRemaining)
                  )}
                >
                  {formatPercent(row.percentRemaining)}
                </td>
                {row.weekAmounts.map((amt, wi) => (
                  <td
                    key={wi}
                    className={cn(
                      "px-2 py-2 text-right tabular-nums",
                      !readOnly && "cursor-pointer hover:bg-primary/10",
                      amt > 0 && "font-semibold"
                    )}
                    onClick={() => {
                      if (readOnly) return;
                      setSelected({
                        categoryId: row.category.id,
                        weekId: weeks[wi].id,
                      });
                      setOpen(true);
                    }}
                  >
                    {amt > 0 ? formatCurrency(amt) : "—"}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="bg-muted/50 font-semibold">
              <td className={cn(FROZEN.cat, "bg-muted px-3 py-2")}>Total</td>
              <td className={cn(FROZEN.budget, "bg-muted px-2 py-2 text-right tabular-nums")}>
                {formatCurrency(totalBudget)}
              </td>
              <td className={cn(FROZEN.spent, "bg-muted px-2 py-2 text-right tabular-nums")}>
                {formatCurrency(totalSpent)}
              </td>
              <td className={cn(FROZEN.pct, "bg-muted px-2 py-2 text-right tabular-nums")}>
                {formatPercent(percentRemaining)}
              </td>
              {weekTotals.map((t, i) => (
                <td key={i} className="px-2 py-2 text-right tabular-nums">
                  {t > 0 ? formatCurrency(t) : "—"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
