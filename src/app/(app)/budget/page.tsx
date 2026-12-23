import { CalendarPlus, Download } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getViewedSemester } from "@/lib/semester";
import { getBudgetGridData } from "@/lib/budget-data";
import { BudgetGrid } from "@/components/budget/budget-grid";
import { ExpenseList } from "@/components/budget/expense-list";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAYMENT_METHODS = [
  { value: "CHECK" as const, label: "Check" },
  { value: "WIRE_TRANSFER" as const, label: "Wire transfer" },
  { value: "CREDIT_CARD" as const, label: "Credit card" },
  { value: "VENMO" as const, label: "Venmo" },
  { value: "CASH" as const, label: "Cash" },
  { value: "OTHER" as const, label: "Other" },
];

export default async function BudgetPage() {
  const semester = await getViewedSemester();
  if (!semester) {
    return (
      <EmptyState
        icon={CalendarPlus}
        title="No active semester"
        description="The budget grid needs an active semester with categories and weeks."
        action={{ href: "/settings", label: "Go to Settings" }}
      />
    );
  }

  const [session, grid, expenses] = await Promise.all([
    auth(),
    getBudgetGridData(semester.id),
    // Expenses mirrored from checks are managed on the Checks page.
    prisma.expense.findMany({
      where: { semesterId: semester.id, checkId: null },
      orderBy: { date: "desc" },
      include: { category: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budget grid"
        description={`${semester.name} · spending by category and week`}
        actions={
          <a
            href={`/api/export/budget?semesterId=${semester.id}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        }
      />
      <BudgetGrid
        semesterId={semester.id}
        readOnly={!semester.isActive}
        weeks={grid.weeks}
        rows={grid.rows}
        weekTotals={grid.weekTotals}
        totalBudget={grid.totalBudget}
        totalSpent={grid.totalSpent}
        totalRemaining={grid.totalRemaining}
        percentRemaining={grid.percentRemaining}
        paymentMethods={PAYMENT_METHODS}
      />
      <ExpenseList
        expenses={expenses}
        readOnly={!semester.isActive}
        categories={grid.categories}
        weeks={grid.weeks}
        paymentMethods={PAYMENT_METHODS}
        isTreasurer={semester.isActive && session?.user.role === "TREASURER"}
      />
    </div>
  );
}
