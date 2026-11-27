"use client";

import React, { useState } from "react";
import Image from "next/image";
import { SUPPORT_METHODS } from "@/constants/support";
import { Copy, Check, Download, ShieldCheck, QrCode } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";

/**
 * DirectPaymentSection
 * Simple, clear, trustworthy direct payment section with instant QR code display
 * and 1-click copyable account numbers.
 */
export default function DirectPaymentSection({
  selectedTier,
  amountNpr,
  className = "",
}) {
  const [activeMethodId, setActiveMethodId] = useState("esewa");
  const [copiedKey, setCopiedKey] = useState(null);

  const activeMethod =
    SUPPORT_METHODS.find((m) => m.id === activeMethodId) || SUPPORT_METHODS[0];

  const handleCopy = (text, key) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  return (
    <div id="direct-payment-section" className={`relative w-full ${className}`}>
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
              SCENE 09 • DIRECT SCAN & PAY
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Direct QR Payment
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          Scan using eSewa, Khalti, or any mobile banking app. Verified official student account for Pawan Rimal.
        </p>
      </div>

      {/* Clean Trustworthy Payment Console */}
      <div className="max-w-3xl mx-auto rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-8 sm:p-12 shadow-2xl">
        {/* Selected Tier Chip */}
        {amountNpr && (
          <div className="mb-8 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-bold">
              <span>CONTRIBUTING TO PROJECT:</span>
              <span className="font-mono text-base font-black text-slate-950 dark:text-white">
                NPR {amountNpr}
              </span>
            </div>
            {selectedTier && (
              <span className="text-xs font-mono font-bold bg-amber-400 text-slate-950 px-3 py-1 rounded-full">
                {selectedTier.name}
              </span>
            )}
          </div>
        )}

        {/* 3 Payment Method Tabs */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {SUPPORT_METHODS.map((method) => {
            const isActive = method.id === activeMethodId;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setActiveMethodId(method.id)}
                className={`flex flex-col items-center justify-center py-4 px-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  isActive
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-slate-950 dark:border-white shadow-lg scale-[1.02]"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                }`}
              >
                <span className="font-black text-sm sm:text-base">
                  {method.label}
                </span>
                <span className="font-mono text-[10px] opacity-80 mt-0.5">
                  {method.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* QR Display Stage */}
        <div className="flex flex-col items-center text-center">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-3xl bg-white p-4 border-2 border-slate-300 shadow-xl flex items-center justify-center overflow-hidden mb-6">
            <Image
              src={activeMethod.qrSrc}
              alt={`${activeMethod.label} QR Code for Pawan Rimal`}
              width={280}
              height={280}
              className="object-contain w-full h-full"
              priority
            />
          </div>

          {/* Account Details with High-Contrast 1-Click Copy */}
          <div className="w-full max-w-md space-y-3 mb-6">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm">
              <span className="text-slate-500 font-bold">Account Name:</span>
              <span className="font-mono font-black text-slate-950 dark:text-white">
                {activeMethod.accountName}
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm">
              <span className="text-slate-500 font-bold">
                {activeMethod.id === "bank" ? "Account No:" : "Phone / ID:"}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-slate-950 dark:text-white">
                  {activeMethod.accountId}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeMethod.accountId, "id")}
                  className="inline-flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-mono text-xs font-black px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
                >
                  {copiedKey === "id" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {activeMethod.bankName && (
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm">
                <span className="text-slate-500 font-bold">Bank Name:</span>
                <span className="font-bold text-slate-950 dark:text-white">
                  {activeMethod.bankName}
                </span>
              </div>
            )}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed mb-6">
            {activeMethod.instruction}
          </p>

          <a
            href={activeMethod.fullCardSrc || activeMethod.qrSrc}
            download={`${activeMethod.id}-qr-bbaeasynotes.png`}
            className="inline-flex items-center gap-2 text-xs font-mono font-black text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download High-Resolution QR</span>
          </a>
        </div>

        {/* Security Badge */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Official Verified Payment Account • Pawan Rimal</span>
        </div>
      </div>
    </div>
  );
}
