"use client";

import { useTransition } from "react";
import { usePathname } from "next/navigation";
import { History } from "lucide-react";
import { toast } from "sonner";
import { viewSemester } from "@/actions/semester";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SemesterOption = { id: string; name: string; isActive: boolean };

// These always act on the active semester (or on none), whatever is picked.
const UNAFFECTED = ["/settings", "/guide"];

function useViewSemester() {
  const [pending, startTransition] = useTransition();
  const view = (id: string) =>
    startTransition(async () => {
      try {
        await viewSemester(id);
      } catch {
        toast.error("Couldn't switch semesters. Refresh and try again.");
      }
    });
  return [pending, view] as const;
}

/** Changes which semester this person sees; everyone else is unaffected. */
export function SemesterPicker({
  semesters,
  viewed,
  onPick,
  className,
}: {
  semesters: SemesterOption[];
  viewed: SemesterOption;
  onPick?: () => void;
  className?: string;
}) {
  const [pending, view] = useViewSemester();
  if (semesters.length < 2) return null;

  return (
    <Select
      items={semesters.map((s) => ({
        value: s.id,
        label: s.isActive ? `${s.name} (active)` : s.name,
      }))}
      value={viewed.id}
      onValueChange={(id) => {
        if (!id || id === viewed.id) return;
        view(id);
        onPick?.();
      }}
      disabled={pending}
    >
      <SelectTrigger aria-label="Semester to view" className={cn("w-full", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {semesters.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.name}
            {s.isActive && " (active)"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Sits above every page while an inactive semester is open. */
export function ReadOnlyBanner({
  semesters,
  viewed,
}: {
  semesters: SemesterOption[];
  viewed: SemesterOption;
}) {
  const pathname = usePathname();
  const [pending, view] = useViewSemester();
  const active = semesters.find((s) => s.isActive);
  if (viewed.isActive || UNAFFECTED.includes(pathname)) return null;

  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-warning-muted px-4 py-2.5 text-sm text-warning-fg"
    >
      <History className="h-4 w-4 shrink-0" />
      <p className="min-w-0 flex-1 basis-56">
        Viewing <strong>{viewed.name}</strong>. It&apos;s read-only because it
        isn&apos;t the active semester.
      </p>
      {active && (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => view(active.id)}
        >
          Back to {active.name}
        </Button>
      )}
    </div>
  );
}
