import { auth } from "@/lib/auth";
import { isOcrEnabled } from "@/lib/ocr";
import { GuideContent } from "@/components/guide/guide-content";

export default async function GuidePage() {
  const session = await auth();
  return (
    <GuideContent
      isTreasurer={session?.user.role === "TREASURER"}
      ocrEnabled={isOcrEnabled()}
    />
  );
}
