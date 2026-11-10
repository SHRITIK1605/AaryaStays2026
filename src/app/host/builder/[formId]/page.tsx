"use client";

import { use } from "react";
import { FormBuilder } from "@/components/builder/FormBuilder";
import { useHost } from "@/components/builder/HostApp";

export default function BuilderPage({ params }: { params: Promise<{ formId: string }> }) {
  const { formId } = use(params);
  const { session } = useHost();
  return <FormBuilder formId={formId} canEdit={session.user.role !== "staff"} />;
}
