import { cn } from "../../../utils/helpers";

export function StatusBadge({ status }: { status: string }) {
  const norm = status.toLowerCase();
  const style =
    norm === "active" || norm === "published" || norm === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : norm === "inactive" || norm === "draft" || norm === "pending"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : norm === "archived"
          ? "border-zinc-200 bg-zinc-100 text-zinc-700"
          : "border-rose-200 bg-rose-50 text-rose-700";

  const dot =
    norm === "active" || norm === "published" || norm === "success"
      ? "bg-emerald-500"
      : norm === "inactive" || norm === "draft" || norm === "pending"
        ? "bg-amber-500"
        : norm === "archived"
          ? "bg-zinc-500"
          : "bg-rose-500";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize",
        style,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      <span>{status}</span>
    </span>
  );
}
