"use client";

import { useParams } from "next/navigation";

import JobWizard from "./job-wizard";

export default function EditJob() {
  const params = useParams();
  const id = String(params.id);

  return <JobWizard initialJobId={id} />;
}
