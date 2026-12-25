"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import OtpInput from "./otp-input";
import { VerifyInput, verifyOtpSchema } from "../schema";
import { useSendOtp, useVerifySignupOtp } from "../hooks";
import { getErrorMessage } from "../utils/utils";

const RESEND_COOLDOWN_SECONDS = 60;

function useCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining]);

  return { remaining, restart: () => setRemaining(seconds) };
}

export default function VerifyEmailForm({
  email,
  signupHref = "/signup",
}: {
  email?: string;
  signupHref?: string;
}) {
  const {
    control,
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm<VerifyInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: email ?? "",
      otp: "",
    },
  });

  const {
    mutate: verify,
    isPending,
    error: verifyError,
    reset: resetVerify,
  } = useVerifySignupOtp();

  const {
    mutate: resend,
    isPending: isResending,
    isSuccess: hasResent,
    error: resendError,
  } = useSendOtp();

  const { remaining, restart } = useCountdown(RESEND_COOLDOWN_SECONDS);

  const otp = watch("otp");

  const onSubmit: SubmitHandler<VerifyInput> = (values) => {
    verify(values);
  };

  const handleResend = () => {
    if (!email || remaining > 0 || isResending) return;
    resend({ email }, { onSuccess: restart });
  };

  if (!email) {
    return (
      <div className="w-full max-w-88 rounded-xl border border-zinc-200 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="space-y-1.5">
          <h1 className="text-[18px] leading-6 font-semibold tracking-tight text-zinc-950">
            We need your email
          </h1>
          <p className="text-[12px] leading-relaxed text-zinc-500">
            We couldn&apos;t tell which email to verify.{" "}
            <Link
              href={signupHref}
              className="font-medium text-blue-600 hover:text-blue-700"
            >
              Go back to sign up
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-88 rounded-xl border border-zinc-200 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="space-y-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500">
          <Mail className="size-4" strokeWidth={1.8} />
        </span>

        <div className="space-y-1.5">
          <h1 className="text-[18px] leading-6 font-semibold tracking-tight text-zinc-950">
            Check your email
          </h1>
          <p className="text-[12px] leading-relaxed text-zinc-500">
            We sent a 6-digit code to
            <br />
            <span className="font-medium text-zinc-900">{email}</span>.{" "}
            <Link
              href={signupHref}
              className="font-medium text-blue-600 hover:text-blue-700"
            >
              Change email
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("email")} />

          <div className="space-y-1.5">
            <Label
              htmlFor="otp-0"
              className="text-[12px] font-medium text-zinc-900"
            >
              Verification code
            </Label>
            <Controller
              name="otp"
              control={control}
              render={({ field }) => (
                <OtpInput
                  idPrefix="otp"
                  value={field.value}
                  onChange={(value) => {
                    if (verifyError) resetVerify();
                    field.onChange(value);
                  }}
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
            disabled={isPending || !/^\d{6}$/.test(otp)}
            className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            {isPending ? "Verifying..." : "Verify email"}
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
                disabled={isResending}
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
