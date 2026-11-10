import type { ReactNode } from "react";
import { HostApp } from "@/components/builder/HostApp";

export const metadata = {
  title: "Host workspace · Aarya Stays",
  description: "Create properties, check-in forms, and review guest submissions.",
};

export default function HostLayout({ children }: { children: ReactNode }) {
  return <HostApp>{children}</HostApp>;
}
