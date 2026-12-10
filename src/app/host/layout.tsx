import type { ReactNode } from "react";
import { HostApp } from "@/components/builder/HostApp";

export const metadata = {
  title: { absolute: "Host workspace · Aarya Stays" },
  robots: { index: false, follow: false },
  description: "Create properties, check-in forms, and review guest submissions.",
};

export default function HostLayout({ children }: { children: ReactNode }) {
  return <HostApp>{children}</HostApp>;
}
