"use client";

import { useParams } from "next/navigation";

import PublicJobDetail from "./public-job-detail";

export default function PublicJobDetailPage() {
  const params = useParams();
  const slug = String(params.slug);

  return <PublicJobDetail slug={slug} />;
}
