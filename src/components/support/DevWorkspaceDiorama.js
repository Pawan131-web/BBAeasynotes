"use client";

import React, { useState } from "react";
import ExactDiorama3D from "./ExactDiorama3D";
import CoffeePaymentPopup from "./CoffeePaymentPopup";

/**
 * DevWorkspaceDiorama
 * Pristine, ultra-minimal 3D interactive showcase displaying the exact 3D miniature
 * developer workspace diorama in real-time WebGL, perfectly centered on the page.
 */
export default function DevWorkspaceDiorama() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);

  const handleCoffeeClick = () => {
    setIsPopupOpen(true);
  };

  const handlePaymentConfirmed = () => {
    setIsPopupOpen(false);
    setIsCelebrating(true);

    setTimeout(() => {
      setIsCelebrating(false);
    }, 7000);
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-80px)] bg-[#F6F5F0] dark:bg-[#0E131F] text-slate-900 dark:text-slate-100 flex flex-col justify-center items-center overflow-hidden font-sans select-none px-4 py-6">
      {/* Background Studio Light Wash */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-amber-400/10 via-rose-400/5 to-transparent blur-3xl pointer-events-none" />

      {/* Centerpiece: The Real-time Interactive 3D Diorama Model */}
      <main className="relative z-10 w-full max-w-4xl flex flex-col items-center my-auto">
        <div className="w-full">
          <ExactDiorama3D onCoffeeClick={handleCoffeeClick} />
        </div>
      </main>

      {/* Celebration Banner Toast */}
      {isCelebrating && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-950 text-white border-2 border-amber-400 px-6 py-3 rounded-2xl shadow-2xl animate-bounce flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div>
            <div className="text-xs font-black uppercase text-amber-300 font-mono">
              FUEL RECEIVED WITH GRATITUDE!
            </div>
            <div className="text-xs text-slate-200">
              Coffee received! Thank you for keeping BBA Easy Notes free forever!
            </div>
          </div>
        </div>
      )}

      {/* Clean, Focused Payment Popup */}
      <CoffeePaymentPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        onConfirmPayment={handlePaymentConfirmed}
      />
    </div>
  );
}
