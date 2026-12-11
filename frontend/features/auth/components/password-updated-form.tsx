import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

import { Button } from "@/components/ui/button";

const PasswordUpdatedForm = () => {
  return (
    <div className="w-full max-w-88 space-y-4">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500 transition-colors hover:text-zinc-700"
      >
        <ArrowLeft className="size-3.5" />
        Back to log in
      </Link>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="space-y-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-green-100 bg-green-50 text-green-600">
            <Check className="size-4" strokeWidth={2.5} />
          </span>

          <div className="space-y-1.5">
            <h1 className="text-[18px] leading-6 font-semibold tracking-tight text-zinc-950">
              Password updated
            </h1>
            <p className="text-[12px] leading-relaxed text-zinc-500">
              You can now log in with your new password.
            </p>
          </div>

          <Button
            asChild
            className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
          >
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PasswordUpdatedForm;
