"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthHeader from "./auth-header";
import GoogleIcon from "./google-icon";
import { LoginInput, LoginSchema } from "../schema";
import { useLogin } from "../hooks";
import { getErrorMessage } from "../utils/utils";

const inputClassName =
  "h-9 rounded-md border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });

  const { mutate: login, isPending, error, isSuccess } = useLogin();

  const onSubmit: SubmitHandler<LoginInput> = (values) => {
    login(values);
  };

  return (
    <div className="w-full max-w-88 space-y-5">
      <AuthHeader heading="Welcome back" />

      <div className="space-y-4">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full rounded-md border-zinc-300 bg-white text-[13px] font-medium text-zinc-900 shadow-none hover:bg-zinc-50 hover:text-zinc-900"
        >
          <GoogleIcon className="size-4" />
          Continue with Google
        </Button>

        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-zinc-200" />
          <span className="text-[11px] text-zinc-400">or</span>
          <span className="h-px flex-1 bg-zinc-200" />
        </div>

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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-[13px] font-medium text-zinc-900"
              >
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-medium text-blue-600 hover:text-blue-700"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••••••"
                className={`${inputClassName} pr-9`}
                {...register("password")}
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
            {errors.password && (
              <p className="text-[11px] text-red-500">
                {errors.password.message}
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
            disabled={isPending || isSuccess}
            className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            {isPending || isSuccess ? "Logging in..." : "Log in"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
