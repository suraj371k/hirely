"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import OtpInput from "./otp-input";
import { VerifyResetOtpInput, VerifyResetOtpSchema } from "../schema";
import { useForgotPassword, useVerifyResetOtp } from "../hooks";
import { getErrorMessage } from "../utils/utils";

const RESEND_COOLDOWN_SECONDS = 60;

export default function ResetCodeForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [remaining, setRemaining] = useState(RESEND_COOLDOWN_SECONDS);
  const {
    control,
    handleSubmit,
    register,
    reset,
    watch,
    formState: { errors },
  } = useForm<VerifyResetOtpInput>({
    resolver: zodResolver(VerifyResetOtpSchema),
    defaultValues: { email, otp: "" },
  });
  const {
    mutate: verify,
    isPending: isVerifying,
    error: verifyError,
  } = useVerifyResetOtp();
  const {
    mutate: resend,
    isPending: isResending,
    isSuccess: hasResent,
    error: resendError,
  } = useForgotPassword();
  const otp = watch("otp");

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = window.setTimeout(
      () => setRemaining((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [remaining]);

  const onSubmit: SubmitHandler<VerifyResetOtpInput> = (values) => {
    verify({ ...values, email });
  };

  const handleResend = () => {
    if (!email || remaining > 0 || isResending) return;
    resend(
      { email },
      {
        onSuccess: () => setRemaining(RESEND_COOLDOWN_SECONDS),
      },
    );
  };

  useEffect(() => {
    reset({ email, otp: "" });
  }, [email, reset]);

  return (
    <div className="w-full max-w-88 space-y-5">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500 transition-colors hover:text-zinc-700"
      >
        <ArrowLeft className="size-3.5" />
        Back to log in
      </Link>

      <div className="space-y-1.5">
        <h1 className="text-[20px] leading-6 font-semibold tracking-tight text-zinc-950">
          Enter the code
        </h1>
        <p className="text-[12px] leading-relaxed text-zinc-500">
          {email ? (
            <>
              If the email is registered, we sent a 6-digit code to{" "}
              <span className="font-medium text-zinc-900">{email}</span>.
            </>
          ) : (
            <>
              We need your email to verify the reset code.{" "}
              <Link
                href="/forgot-password"
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                Request a code
              </Link>
              .
            </>
          )}
        </p>
      </div>

      <div className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("email")} />
          <div className="space-y-1.5">
            <Label
              htmlFor="reset-otp-0"
              className="text-[12px] font-medium text-zinc-900"
            >
              Verification code
            </Label>
            <Controller
              name="otp"
              control={control}
              render={({ field }) => (
                <OtpInput
                  idPrefix="reset-otp"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.otp && (
              <p className="text-[11px] text-red-500">{errors.otp.message}</p>
            )}
            {verifyError && (
              <p role="alert" className="text-[11px] text-red-500">
                {getErrorMessage(verifyError)}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={!email || isVerifying || !/^\d{6}$/.test(otp)}
            className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            {isVerifying ? "Verifying..." : "Verify code"}
          </Button>
        </form>

        <div className="space-y-1 text-center text-[11px] text-zinc-500">
          <p>
            Didn&apos;t get a code?{" "}
            {remaining > 0 ? (
              <span className="text-zinc-400">Resend in {remaining}s</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={!email || isResending}
                className="font-medium text-blue-600 hover:text-blue-700 disabled:opacity-60"
              >
                {isResending ? "Sending..." : "Resend code"}
              </button>
            )}
          </p>
          {hasResent && remaining > 0 && !resendError && (
            <p className="text-green-600">
              If your email is registered, a new code is on its way.
            </p>
          )}
          {resendError && (
            <p role="alert" className="text-red-500">
              {getErrorMessage(resendError)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
