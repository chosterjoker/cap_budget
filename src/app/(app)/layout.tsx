import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getViewedSemester } from "@/lib/semester";
import { prisma } from "@/lib/prisma";
import { Toaster } from "@/components/ui/sonner";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [viewed, semesters] = await Promise.all([
    getViewedSemester(),
    prisma.semester.findMany({
      orderBy: { startDate: "desc" },
      select: { id: true, name: true, isActive: true },
    }),
  ]);

  return (
    <AppShell
      user={session.user}
      semesters={semesters}
      viewed={
        viewed && { id: viewed.id, name: viewed.name, isActive: viewed.isActive }
      }
    >
      {children}
      <Toaster />
    </AppShell>
  );
}
