"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession, requireTreasurer } from "@/lib/auth";
import type { PaymentMethod } from "@prisma/client";

export async function createExpense(data: {
  semesterId: string;
  categoryId: string;
  weekId?: string;
  amount: number;
  description: string;
  date: string;
  paymentMethod: PaymentMethod;
}) {
  await requireSession();

  if (!Number.isFinite(data.amount) || data.amount <= 0) {
    throw new Error("Enter an amount greater than zero.");
  }
  if (!data.date || Number.isNaN(new Date(data.date).getTime())) {
    throw new Error("Enter a valid date.");
  }
  // Any officer can call this, so make sure the category (and week) really
  // belong to the semester being written to.
  const [category, week] = await Promise.all([
    prisma.budgetCategory.findFirst({
      where: { id: data.categoryId, semesterId: data.semesterId },
      select: { id: true },
    }),
    data.weekId
      ? prisma.week.findFirst({
          where: { id: data.weekId, semesterId: data.semesterId },
          select: { id: true },
        })
      : null,
  ]);
  if (!category) throw new Error("Pick a budget category from this semester.");
  if (data.weekId && !week) throw new Error("Pick a week from this semester.");

  await prisma.expense.create({
    data: {
      semesterId: data.semesterId,
      categoryId: data.categoryId,
      weekId: data.weekId || null,
      amount: data.amount,
      description: data.description,
      date: new Date(data.date),
      paymentMethod: data.paymentMethod,
      // Linking an expense to a check is done by createCheck, not here.
      checkId: null,
    },
  });

  revalidatePath("/budget");
  revalidatePath("/");
}

export async function deleteExpense(id: string) {
  await requireTreasurer();
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/budget");
  revalidatePath("/");
}
