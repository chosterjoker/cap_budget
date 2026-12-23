"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ExternalLink, ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { setReceipt } from "@/actions/reimbursements";
import { downscaleImage } from "@/lib/image";
import { formatCurrency } from "@/lib/format";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * A row's receipt: a thumbnail that opens full size, or a way to add one that
 * was forgotten. `canChange` mirrors the rule `setReceipt` enforces.
 */
export function ReceiptViewer({
  reimbursementId,
  name,
  amount,
  receiptUrl,
  canChange,
}: {
  reimbursementId: string;
  name: string;
  amount: number;
  receiptUrl: string | null;
  canChange: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    e.target.value = ""; // so the same file can be picked again after a failure
    if (!original) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("receipt", await downscaleImage(original));
      const res = await setReceipt(reimbursementId, fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(receiptUrl ? "Receipt replaced" : "Receipt added");
      router.refresh();
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const uploadIcon = uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />;

  return (
    <>
      {canChange && (
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
          aria-label={`Receipt image for ${name}`}
        />
      )}

      {receiptUrl ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`View receipt for ${name}`}
          className="relative block h-12 w-12 cursor-zoom-in overflow-hidden rounded border outline-none transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image src={receiptUrl} alt="" fill sizes="48px" className="object-cover" />
        </button>
      ) : canChange ? (
        <Button
          variant="ghost"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          aria-label={`Add receipt for ${name}`}
        >
          {uploadIcon} Add
        </Button>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      )}

      {receiptUrl && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader className="pr-8">
              <DialogTitle>
                {name} · {formatCurrency(amount)}
              </DialogTitle>
            </DialogHeader>
            <div className="relative h-[65dvh] overflow-hidden rounded-lg bg-muted">
              <Image
                src={receiptUrl}
                alt={`Receipt for ${name}`}
                fill
                sizes="(min-width: 640px) 42rem, 100vw"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              {canChange && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => inputRef.current?.click()}
                >
                  {uploadIcon} Replace
                </Button>
              )}
              <a
                href={receiptUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ExternalLink /> Open original
              </a>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
