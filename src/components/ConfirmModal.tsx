"use client";
import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Trash2, X } from "lucide-react";

type Props = {
  open: boolean;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Globally reusable modern delete & confirmation dialog */
export default function ConfirmModal({
  open,
  title = "Confirm Delete",
  message,
  confirmText = "Delete",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  const isDanger = variant === "danger";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={() => !loading && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-desc"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-maroon/10"
      >
        <button
          type="button"
          aria-label="Close"
          disabled={loading}
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-full p-1.5 text-ink/40 transition hover:bg-blush hover:text-maroon disabled:opacity-40"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ring-8 ${
              isDanger
                ? "bg-red-50 text-red-600 ring-red-50/60"
                : "bg-blush text-maroon ring-blush/50"
            }`}
          >
            {isDanger ? <Trash2 size={24} /> : <CheckCircle2 size={24} />}
          </div>

          <h3 id="confirm-modal-title" className="font-serif text-xl font-semibold text-ink">
            {title}
          </h3>
          <p id="confirm-modal-desc" className="mt-2 text-sm leading-relaxed text-ink/65">
            {message}
          </p>

          {isDanger && (
            <div className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-50/70 px-3 py-2 text-xs text-red-700">
              <AlertTriangle size={14} className="shrink-0" />
              <span>This action is permanent and cannot be undone.</span>
            </div>
          )}

          <div className="mt-6 flex w-full gap-3">
            <button
              type="button"
              className="btn-outline flex-1"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`btn flex-1 text-white ${
                isDanger
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-maroon hover:bg-maroon-dark"
              }`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Processing…" : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
