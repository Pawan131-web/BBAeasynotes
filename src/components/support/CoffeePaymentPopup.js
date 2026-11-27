"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { SUPPORT_METHODS } from "@/constants/support";
import { X, Copy, Check, Download, ShieldCheck, Heart, Sparkles, Coffee } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";

/**
 * CoffeePaymentPopup
 * Clean, beautifully designed popup for fueling the 3D developer robot "Byte"
 * with Hot Chiya via eSewa, Khalti, or Siddhartha Bank.
 */
export default function CoffeePaymentPopup({
  isOpen,
  onClose,
  onConfirmPayment,
}) {
  const [selectedAmount, setSelectedAmount] = useState(50);
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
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

  const currentAmount = isCustom && customAmount ? parseInt(customAmount, 10) || 0 : selectedAmount;

  const handleCopy = (text, key) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleSelectPreset = (amt) => {
    setIsCustom(false);
    setSelectedAmount(amt);
    setCustomAmount("");
  };

  const handleCustomChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    setCustomAmount(val);
    setIsCustom(true);
  };

  const handleConfirm = () => {
    if (onConfirmPayment) {
      onConfirmPayment(currentAmount);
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
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-slate-900 dark:border-white shadow-[8px_8px_0_#0F172A] dark:shadow-[8px_8px_0_#FFFFFF] p-6 sm:p-8 my-8 text-slate-900 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment popup"
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="inline-flex items-center gap-1.5 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-mono text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-amber-300 dark:border-amber-800 mb-2">
            <Coffee className="w-3.5 h-3.5" />
            <span>Fuel the Developer Robot</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
            Buy Byte a Coffee ☕
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Scan with your mobile wallet to keep BBA Easy Notes fast, updated, and 100% free.
          </p>
        </div>

        {/* 1. Contribution Amount Chips */}
        <div className="my-5">
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-2">
            SELECT COFFEE FUEL AMOUNT
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            {[
              { amt: 50, label: "☕ Hot Chiya" },
              { amt: 100, label: "🍜 Wai-Wai" },
              { amt: 250, label: "🍕 Pizza" },
              { amt: 500, label: "🛡️ Server" },
            ].map(({ amt, label }) => {
              const isActive = !isCustom && selectedAmount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleSelectPreset(amt)}
                  className={`p-2.5 rounded-xl border-2 text-xs font-black transition-all cursor-pointer ${
                    isActive
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-slate-950 dark:border-white shadow-md scale-102"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                  }`}
                >
                  <span className="block font-mono text-sm">NPR {amt}</span>
                  <span className="block text-[10px] font-semibold opacity-75 mt-0.5">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Amount option */}
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-xs font-mono font-black text-slate-400">
              NPR
            </span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Or enter any custom amount..."
              value={customAmount}
              onChange={handleCustomChange}
              className="w-full pl-14 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-sm font-mono font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* 2. Payment Method Tabs */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {SUPPORT_METHODS.map((method) => {
            const isActive = method.id === activeMethodId;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setActiveMethodId(method.id)}
                className={`py-2.5 px-2 rounded-2xl border-2 text-xs font-black transition-all cursor-pointer ${
                  isActive
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-slate-950 dark:border-white shadow-md"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                }`}
              >
                <span>{method.label}</span>
                <span className="block font-mono text-[9px] opacity-75 mt-0.5">
                  {method.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3. QR Display & Account Details */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 flex flex-col items-center text-center">
          <div className="relative w-48 h-48 rounded-2xl bg-white p-2.5 border-2 border-slate-200 shadow-md flex items-center justify-center overflow-hidden mb-3">
            <Image
              src={activeMethod.qrSrc}
              alt={`${activeMethod.label} QR`}
              width={190}
              height={190}
              className="object-contain w-full h-full"
              priority
            />
          </div>

          <div className="w-full space-y-2 mb-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 font-bold">Account Name:</span>
              <span className="font-mono font-black text-slate-950 dark:text-white">
                {activeMethod.accountName}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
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
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono text-[10px] font-black px-2 py-1 rounded-md cursor-pointer transition-colors"
                >
                  {copiedKey === "id" ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            {activeMethod.instruction}
          </p>
        </div>

        {/* 4. Action Confirmation Button */}
        <div className="mt-5">
          <StudioButton
            variant="clay-primary"
            size="lg"
            onClick={handleConfirm}
            icon={Sparkles}
            className="w-full"
          >
            I've Sent the Fuel! (NPR {currentAmount}) 💖
          </StudioButton>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Official Verified Student Account • Pawan Rimal</span>
        </div>
      </div>
    </div>
  );
}
