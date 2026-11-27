import { notFound } from "next/navigation";
import PerfClient from "./PerfClient";

export const metadata = {
  title: "Performance Telemetry (Task BF2) | BBA Easy Notes",
  robots: { index: false, follow: false },
};

export default function PerfPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <PerfClient />;
}
