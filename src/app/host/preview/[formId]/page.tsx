"use client";

import { use } from "react";
import { PreviewScreen } from "@/components/builder/screens";

export default function PreviewPage({ params }: { params: Promise<{ formId: string }> }) {
  const { formId } = use(params);
  return <PreviewScreen formId={formId} />;
}
