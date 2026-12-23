"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteExpense, updateExpense } from "@/actions/expenses";
import { formatCurrency, formatDate } from "@/lib/format";
import { ExpenseForm, type ExpenseFormOptions } from "@/components/budget/expense-form";
import { LoggedAt } from "@/components/common/logged-at";
import { EmptyRow } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PaymentMethod } from "@prisma/client";

type Expense = {
  id: string;
  categoryId: string;
  weekId: string | null;
  amount: number;
  description: string;
  date: Date;
  createdAt: Date;
  paymentMethod: PaymentMethod;
  category: { name: string };
};

/**
 * Expenses typed straight into the budget. Checks and reimbursements have
 * pages of their own; these had nowhere to be corrected but here.
 */
export function ExpenseList({
  expenses,
  isTreasurer,
  readOnly,
  ...options
}: ExpenseFormOptions & {
  expenses: Expense[];
  isTreasurer: boolean;
  readOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Expense | null>(null);
  const methodLabels = Object.fromEntries(
    options.paymentMethods.map((p) => [p.value, p.label])
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Added expenses</CardTitle>
        <CardDescription>
          Entered with “Add expense”, not from a check or reimbursement
          {!isTreasurer && !readOnly && ". Ask the treasurer to correct one"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-xl border border-border/70">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                {isTreasurer && <TableHead />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>
                    {formatDate(e.date)}
                    <LoggedAt date={e.createdAt} />
                  </TableCell>
                  <TableCell>{e.description}</TableCell>
                  <TableCell>{e.category.name}</TableCell>
                  <TableCell>{methodLabels[e.paymentMethod]}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(e.amount)}
                  </TableCell>
                  {isTreasurer && (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setEditing(e)}>
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (!confirm(`Delete "${e.description}"?`)) return;
                            try {
                              await deleteExpense(e.id);
                              toast.success("Expense deleted");
                              router.refresh();
                            } catch {
                              toast.error("Failed to delete expense");
                            }
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {expenses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={isTreasurer ? 6 : 5}>
                    <EmptyRow>No expenses added by hand.</EmptyRow>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit expense</DialogTitle>
          </DialogHeader>
          {editing && (
            <ExpenseForm
              {...options}
              defaults={editing}
              onSave={async (data) => {
                try {
                  await updateExpense(editing.id, data);
                  toast.success("Saved");
                  setEditing(null);
                  router.refresh();
                } catch {
                  toast.error("Failed to save");
                }
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
