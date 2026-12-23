"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertActiveSemester } from "@/lib/semester";
import { requireSession, requireTreasurer } from "@/lib/auth";
import type { PaymentMethod } from "@prisma/client";

export type ExpenseInput = {
  categoryId: string;
  weekId?: string;
  amount: number;
  description: string;
  date: string;
  paymentMethod: PaymentMethod;
};

/**
 * Checks the fields and returns them ready to write. Any officer can add an
 * expense, so the category (and week) must really belong to the semester.
 */
async function validatedExpense(semesterId: string, data: ExpenseInput) {
  if (!Number.isFinite(data.amount) || data.amount <= 0) {
    throw new Error("Enter an amount greater than zero.");
  }
  if (!data.date || Number.isNaN(new Date(data.date).getTime())) {
    throw new Error("Enter a valid date.");
  }
  const [category, week] = await Promise.all([
    prisma.budgetCategory.findFirst({
      where: { id: data.categoryId, semesterId },
      select: { id: true },
    }),
    data.weekId
      ? prisma.week.findFirst({
          where: { id: data.weekId, semesterId },
          select: { id: true },
        })
      : null,
  ]);
  if (!category) throw new Error("Pick a budget category from this semester.");
  if (data.weekId && !week) throw new Error("Pick a week from this semester.");

  return {
    categoryId: data.categoryId,
    // Null means "place it by date" — see getBudgetGridData.
    weekId: data.weekId || null,
    amount: data.amount,
    description: data.description,
    date: new Date(data.date),
    paymentMethod: data.paymentMethod,
  };
}

function revalidate() {
  revalidatePath("/budget");
  revalidatePath("/calendar");
  revalidatePath("/");
}

export async function createExpense(data: ExpenseInput & { semesterId: string }) {
  await requireSession();
  await assertActiveSemester(data.semesterId);
  await prisma.expense.create({
    data: {
      semesterId: data.semesterId,
      ...(await validatedExpense(data.semesterId, data)),
      // Linking an expense to a check is done by createCheck, not here.
      checkId: null,
    },
  });
  revalidate();
}

// Expenses mirrored from a check follow that check; changing one here would
// leave the budget disagreeing with the check register.
async function findHandAdded(id: string) {
  const expense = await prisma.expense.findUnique({
    where: { id },
    select: { semesterId: true, checkId: true },
  });
  if (!expense) throw new Error("Expense not found");
  if (expense.checkId) throw new Error("Change this from its check instead.");
  await assertActiveSemester(expense.semesterId);
  return expense;
}

export async function updateExpense(id: string, data: ExpenseInput) {
  await requireTreasurer();
  const { semesterId } = await findHandAdded(id);
  await prisma.expense.update({
    where: { id },
    data: await validatedExpense(semesterId, data),
  });
  revalidate();
}

export async function deleteExpense(id: string) {
  await requireTreasurer();
  await findHandAdded(id);
  await prisma.expense.delete({ where: { id } });
  revalidate();
}
