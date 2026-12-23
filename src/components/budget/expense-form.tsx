"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toDateInput, todayInput } from "@/lib/format";
import type { ExpenseInput } from "@/actions/expenses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PaymentMethod } from "@prisma/client";

export type ExpenseFormOptions = {
  categories: { id: string; name: string }[];
  weeks: { id: string; weekNumber: number; label: string | null }[];
  paymentMethods: { value: PaymentMethod; label: string }[];
};

// Stands in for "no week chosen", so an edit can go back to placing by date.
const AUTO_WEEK = "auto";

/** The fields of a hand-added expense, for both adding and editing one. */
export function ExpenseForm({
  categories,
  weeks,
  paymentMethods,
  defaults,
  onSave,
}: ExpenseFormOptions & {
  defaults?: {
    categoryId?: string;
    weekId?: string | null;
    amount?: number;
    description?: string;
    date?: Date;
    paymentMethod?: PaymentMethod;
  };
  onSave: (data: ExpenseInput) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const weekItems: Record<string, string> = {
    [AUTO_WEEK]: "Auto from date",
    ...Object.fromEntries(
      weeks.map((w) => [w.id, `W${w.weekNumber}${w.label ? ` — ${w.label}` : ""}`])
    ),
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const weekId = fd.get("weekId") as string;
    setSaving(true);
    try {
      await onSave({
        categoryId: fd.get("categoryId") as string,
        weekId: weekId && weekId !== AUTO_WEEK ? weekId : undefined,
        amount: parseFloat(fd.get("amount") as string),
        description: fd.get("description") as string,
        date: fd.get("date") as string,
        paymentMethod: fd.get("paymentMethod") as PaymentMethod,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          name="categoryId"
          defaultValue={defaults?.categoryId}
          items={Object.fromEntries(categories.map((c) => [c.id, c.name]))}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Week</Label>
        <Select
          name="weekId"
          defaultValue={defaults?.weekId ?? AUTO_WEEK}
          items={weekItems}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[AUTO_WEEK, ...weeks.map((w) => w.id)].map((id) => (
              <SelectItem key={id} value={id}>
                {weekItems[id]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Amount</Label>
          <Input
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={defaults?.amount}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Date</Label>
          <Input
            name="date"
            type="date"
            defaultValue={defaults?.date ? toDateInput(defaults.date) : todayInput()}
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Input name="description" defaultValue={defaults?.description} required />
      </div>
      <div className="space-y-2">
        <Label>Payment method</Label>
        <Select
          name="paymentMethod"
          defaultValue={defaults?.paymentMethod ?? "CHECK"}
          items={Object.fromEntries(paymentMethods.map((p) => [p.value, p.label]))}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {paymentMethods.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full" disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save
      </Button>
    </form>
  );
}
