import { notFound } from "next/navigation";
import ButtonLabClient from "./ButtonLabClient";

export const metadata = {
  title: "Button Lab (Styles A to I) | BBA Easy Notes Dev",
  description: "Interactive preview and design system documentation for Button Styles A to I",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ButtonLabPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <ButtonLabClient />;
}
