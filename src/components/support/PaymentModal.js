"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { SUPPORT_METHODS } from "@/constants/support";
import { X, Copy, Check, Download, ShieldCheck, Heart } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";

/**
 * PaymentModal
 * Focused modal for immediate QR payments triggered from interactive CTAs.
 */
export default function PaymentModal({
  isOpen,
  onClose,
  selectedTier,
  amountNpr,
  isCustom = false,
}) {
  const [activeMethodId, setActiveMethodId] = useState("esewa");
  const [copiedKey, setCopiedKey] = useState(null);

  const activeMethod =
    SUPPORT_METHODS.find((m) => m.id === activeMethodId) || SUPPORT_METHODS[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = (text, key) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-10 my-8 text-slate-900 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pb-5 border-b border-slate-100 dark:border-slate-800">
          <span className="font-mono text-xs font-black uppercase tracking-widest text-rose-500 block mb-1">
            SPONSOR BBA EASY NOTES
          </span>
          <h3 className="text-2xl sm:text-3xl font-black">
            Scan to Fuel the Engine
          </h3>

          <div className="mt-3 inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-xl text-xs font-bold">
            <span className="text-slate-500">Amount:</span>
            <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
              NPR {amountNpr || (selectedTier ? selectedTier.amountNpr : 50)}
            </span>
            {selectedTier && !isCustom && (
              <span className="text-slate-600 dark:text-slate-300">
                • {selectedTier.name}
              </span>
            )}
          </div>
        </div>

        {/* Payment Tabs */}
        <div className="grid grid-cols-3 gap-2.5 my-6">
          {SUPPORT_METHODS.map((method) => {
            const isActive = method.id === activeMethodId;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setActiveMethodId(method.id)}
                className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl border-2 text-xs font-black transition-all cursor-pointer ${
                  isActive
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-transparent shadow-md"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                }`}
              >
                <span>{method.label}</span>
                <span className="font-mono text-[9px] opacity-75 mt-0.5">
                  {method.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* QR Stage */}
        <div className="flex flex-col items-center text-center">
          <div className="relative w-56 h-56 rounded-2xl bg-white p-3 border-2 border-slate-200 shadow-md flex items-center justify-center overflow-hidden mb-5">
            <Image
              src={activeMethod.qrSrc}
              alt={`${activeMethod.label} QR`}
              width={220}
              height={220}
              className="object-contain w-full h-full"
              priority
            />
          </div>

          {/* Account Details */}
          <div className="w-full space-y-2 mb-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 font-bold">Account Name:</span>
              <span className="font-mono font-black text-slate-900 dark:text-white">
                {activeMethod.accountName}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 font-bold">
                {activeMethod.id === "bank" ? "Account No:" : "Phone / ID:"}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  {activeMethod.accountId}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeMethod.accountId, "id")}
                  className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 font-mono text-[11px] font-black px-2.5 py-1 rounded-md cursor-pointer transition-colors"
                >
                  {copiedKey === "id" ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {activeMethod.instruction}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2 text-[11px] font-bold text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Official Verified Account (Pawan Rimal)</span>
        </div>
      </div>
    </div>
  );
}
