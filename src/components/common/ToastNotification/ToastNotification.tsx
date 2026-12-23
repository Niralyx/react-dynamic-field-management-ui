import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { cn } from "../../../utils/helpers";

export function ToastNotification() {
  const { toasts, dismissToast } = useFieldEngine();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "warning"
              ? TriangleAlert
              : toast.variant === "error"
                ? AlertCircle
                : Info;

        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-2.5 rounded-md border bg-white p-3 shadow-md",
              toast.variant === "success" && "border-emerald-200",
              toast.variant === "warning" && "border-amber-200",
              toast.variant === "error" && "border-rose-200",
              toast.variant === "info" && "border-border-default",
            )}
          >
            <Icon
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                toast.variant === "success" && "text-emerald-600",
                toast.variant === "warning" && "text-amber-600",
                toast.variant === "error" && "text-rose-600",
                toast.variant === "info" && "text-[#1a63eb]",
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-text-primary">
                {toast.title}
              </p>
              {toast.description ? (
                <p className="mt-0.5 text-[11.5px] text-text-muted">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-text-muted hover:bg-bg-subtle"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
