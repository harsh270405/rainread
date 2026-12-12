import { Suspense } from "react";
import { BookView } from "@/components/chat/book-view";

export default function BookPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="p-10 text-ink-soft">Opening the book…</div>}
    >
      <BookView params={params} />
    </Suspense>
  );
}
