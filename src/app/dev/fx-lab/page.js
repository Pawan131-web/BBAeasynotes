import { notFound } from "next/navigation";
import FxLabClient from "./FxLabClient";

export const metadata = {
  title: "FX Animation Lab | Dev",
  robots: {
    index: false,
    follow: false,
  },
};

export default function FxLabPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <FxLabClient />;
}
