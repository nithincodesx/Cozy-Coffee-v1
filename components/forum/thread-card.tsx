import Link from "next/link";
import { MessageCircle, UsersRound } from "lucide-react";

type Thread = {
  id: string;
  title: string;
  category: string;
  replies: number;
  participants: number;
  lastActive: string;
};

export function ThreadCard({ thread }: { thread: Thread }) {
  return (
    <Link
      href={`/forum/${thread.id}`}
      className="rounded-lg border border-cream bg-milk p-5 transition-colors hover:bg-cream block"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">{thread.category}</p>
      <h3 className="mt-3 min-h-16 font-display text-2xl leading-tight text-espresso">{thread.title}</h3>
      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle className="h-4 w-4" />
          {thread.replies} replies
        </span>
        <span className="inline-flex items-center gap-1.5">
          <UsersRound className="h-4 w-4" />
          {thread.participants} people
        </span>
        <span>{thread.lastActive}</span>
      </div>
    </Link>
  );
}

