import type { Metadata } from "next";
import { CheckInPortal } from "@/components/check-in/CheckInPortal";

export const metadata: Metadata = {
  title: "Pre-arrival check-in · Aarya Stays",
  description: "Submit guest details, identity photos, and a signature before you arrive.",
};

export default function WebcheckinPage() {
  return <CheckInPortal />;
}
