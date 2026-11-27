"use client";

import { Check, RotateCcw, Loader2 } from "lucide-react";

export default function SaveDiscardBar({
  show = false,
  saving = false,
  onSave,
  onDiscard,
  saveLabel = "Save changes",
  discardLabel = "Discard",
  message = "You have unsaved changes.",
}) {
  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className="bg-[#12264F] text-white rounded-[14px] px-4 sm:px-5 py-3 shadow-xl border border-white/10 flex items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#F5B82E] animate-pulse shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-slate-200 truncate">
            {message}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={onDiscard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{discardLabel}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[10px] bg-[#F5B82E] text-[#12264F] text-xs font-bold hover:bg-[#E5A71E] active:scale-95 transition-all disabled:opacity-50 shadow-xs cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{saveLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
