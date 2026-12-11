"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthHeader from "./auth-header";
import { ForgotPasswordInput, ForgotPasswordSchema } from "../schema";
import { useForgotPassword } from "../hooks";
import { getErrorMessage } from "../utils/utils";

const inputClassName =
  "h-9 rounded-md border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15";

const ForgotPasswordForm = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(ForgotPasswordSchema),
  });
  const { mutate: requestReset, isPending, error } = useForgotPassword();

  const onSubmit: SubmitHandler<ForgotPasswordInput> = ({ email }) => {
    requestReset(
      { email },
      {
        onSuccess: () => {
          window.sessionStorage.removeItem("passwordResetToken");
          router.push(
            `/forgot-password/verify-code?email=${encodeURIComponent(email)}`,
          );
        },
      },
    );
  };

  return (
    <div className="w-full max-w-88 space-y-5">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500 transition-colors hover:text-zinc-700"
      >
        <ArrowLeft className="size-3.5" />
        Back to log in
      </Link>

      <AuthHeader
        heading="Reset your password"
        paragraph="Enter the email linked to your account and we'll send a 6-digit code."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="email"
            className="text-[13px] font-medium text-zinc-900"
          >
            Email
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="alex.morgan@gmail.com"
            className={inputClassName}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-[11px] text-red-500">{errors.email.message}</p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-[12px] text-red-500">
            {getErrorMessage(error)}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8] disabled:opacity-60"
        >
          {isPending ? "Sending..." : "Send code"}
        </Button>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;
