"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

const RangeContext = createContext({
  range: "7d",
  setRange: () => {},
});

export function RangeProvider({ children }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlRange = searchParams.get("range");
  const initial = ["today", "7d", "30d"].includes(urlRange) ? urlRange : "7d";

  const [range, setRangeState] = useState(initial);

  useEffect(() => {
    if (urlRange && ["today", "7d", "30d"].includes(urlRange) && urlRange !== range) {
      setRangeState(urlRange);
    }
  }, [urlRange, range]);

  const setRange = (newRange) => {
    if (!["today", "7d", "30d"].includes(newRange)) return;
    setRangeState(newRange);
    // If on /admin or /admin/analytics, sync to URL search params without full refresh
    if (pathname === "/admin" || pathname === "/admin/analytics") {
      const sp = new URLSearchParams(searchParams.toString());
      sp.set("range", newRange);
      router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
    }
  };

  return (
    <RangeContext.Provider value={{ range, setRange }}>
      {children}
    </RangeContext.Provider>
  );
}

export function useAdminRange() {
  return useContext(RangeContext);
}
