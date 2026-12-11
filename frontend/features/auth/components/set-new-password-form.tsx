"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Circle, Eye, EyeOff } from "lucide-react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthHeader from "./auth-header";
import { ResetPasswordInput, ResetPasswordSchema } from "../schema";
import { useResetPassword } from "../hooks";
import { getErrorMessage } from "../utils/utils";

const inputClassName =
  "h-9 rounded-md border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15";

const SetNewPasswordForm = () => {
  const router = useRouter();
  const [hasResetToken, setHasResetToken] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
  });
  const {
    mutate: updatePassword,
    isPending,
    error,
  } = useResetPassword();

  const password = watch("newPassword") ?? "";

  useEffect(() => {
    const token = window.sessionStorage.getItem("passwordResetToken");
    if (!token) {
      router.replace("/forgot-password");
      return;
    }
    setHasResetToken(true);
  }, [router]);

  const onSubmit: SubmitHandler<ResetPasswordInput> = (values) => {
    const token = window.sessionStorage.getItem("passwordResetToken");
    if (!token) {
      router.replace("/forgot-password");
      return;
    }
    updatePassword({ token, newPassword: values.newPassword });
  };

  const requirements = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One letter", met: /[A-Za-z]/.test(password) },
    { label: "One number", met: /\d/.test(password) },
  ];

  return (
    <div className="w-full max-w-88 space-y-5">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500 transition-colors hover:text-zinc-700"
      >
        <ArrowLeft className="size-3.5" />
        Back to log in
      </Link>

      <AuthHeader heading="Set a new password" />

      {hasResetToken && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="newPassword"
            className="text-[13px] font-medium text-zinc-900"
          >
            New password
          </Label>
          <div className="relative">
            <Input
              id="newPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="•••••••••"
              value={password}
              aria-describedby="password-requirements"
              {...register("newPassword")}
              className={`${inputClassName} pr-9`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-500 transition-colors hover:text-zinc-700"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          <ul
            id="password-requirements"
            className="space-y-1 pt-0.5"
            aria-label="Password requirements"
          >
            {requirements.map((requirement) => (
              <li
                key={requirement.label}
                className={`flex items-center gap-1.5 text-[11px] ${
                  requirement.met ? "text-green-600" : "text-zinc-500"
                }`}
              >
                {requirement.met ? (
                  <Check className="size-3" strokeWidth={3} />
                ) : (
                  <Circle className="size-3 text-zinc-400" />
                )}
                {requirement.label}
              </li>
            ))}
          </ul>
          {errors.newPassword && (
              <p className="text-[11px] text-red-500">
                {errors.newPassword.message}
              </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="confirmPassword"
            className="text-[13px] font-medium text-zinc-900"
          >
            Confirm password
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              className={`${inputClassName} pr-9`}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-500 transition-colors hover:text-zinc-700"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-[11px] text-red-500">
              {errors.confirmPassword.message}
            </p>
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
          {isPending ? "Updating..." : "Update password"}
        </Button>
        </form>
      )}
    </div>
  );
};

export default SetNewPasswordForm;
