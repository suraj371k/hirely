"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// import ApplyingToBanner from "./applying-to-banner";
import AuthHeader from "./auth-header";
import GoogleIcon from "./google-icon";
import { passwordStrength } from "../utils/utils";
import { SignupInput, SignupSchema } from "../schema";
import { useSignup } from "../hooks";

const inputClassName =
  "h-9 rounded-md border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15";

const SignupForm = () => {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(SignupSchema),
    defaultValues: { role: "CANDIDATE" },
  });
  const { isPending, mutateAsync } = useSignup();

  const password = watch("password") ?? "";

  const onSubmit: SubmitHandler<SignupInput> = async (values) => {
    await mutateAsync(values);
  };

  const strength = useMemo(() => passwordStrength(password), [password]);

  const strengthHint =
    password.length === 0 || password.length < 8
      ? "At least 8 characters"
      : strength < 4
        ? "Add uppercase, a number or a symbol to strengthen it"
        : "Strong password";

  return (
    <div className="w-full max-w-88 space-y-5">
      {/* <ApplyingToBanner /> */}

      <AuthHeader
        heading="Create your account"
        paragraph="Apply to jobs and track every application in one place."
      />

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
              htmlFor="fullName"
              className="text-[13px] font-medium text-zinc-900"
            >
              Full name
            </Label>
            <Input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              className={inputClassName}
              {...register("name")}
              required
            />
            {errors.name && (
              <p className="text-[11px] text-red-500">{errors.name.message}</p>
            )}
          </div>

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
              placeholder="rohan.kulkarni@gmail.com"
              className={inputClassName}
              required
              {...register("email")}
            />
            {errors.email && (
              <p className="text-[11px] text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="role"
              className="text-[13px] font-medium text-zinc-900"
            >
              I am signing up as
            </Label>
            <select
              id="role"
              className={`${inputClassName} w-full border px-3 outline-none focus-visible:ring-[3px]`}
              {...register("role")}
            >
              <option value="CANDIDATE">Candidate</option>
              <option value="COMPANY">Employer</option>
            </select>
            {errors.role && (
              <p className="text-[11px] text-red-500">{errors.role.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="password"
              className="text-[13px] font-medium text-zinc-900"
            >
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••••••"
                value={password}
                aria-describedby="password-hint"
                required
                {...register("password")}
                className={`${inputClassName} pr-9`}
              />
              {errors.password && (
                <p className="text-[11px] text-red-500">
                  {errors.password.message}
                </p>
              )}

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

            <div className="flex gap-1" aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <span
                  key={index}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    index < strength
                      ? strength <= 1
                        ? "bg-red-500"
                        : strength === 2
                          ? "bg-amber-500"
                          : "bg-green-600"
                      : "bg-zinc-200"
                  }`}
                />
              ))}
            </div>
            <p id="password-hint" className="text-[11px] text-zinc-500">
              {strengthHint}
            </p>
          </div>

          <div className="flex items-start gap-2">
            <Checkbox id="terms" className="mt-px border-zinc-300" />
            <Label
              htmlFor="terms"
              className="flex-wrap gap-x-1 text-[12px] leading-relaxed font-normal text-zinc-600"
            >
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-medium text-zinc-900 underline underline-offset-2"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-zinc-900 underline underline-offset-2"
              >
                Privacy Policy
              </Link>
            </Label>
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="h-10 w-full rounded-md bg-[#2563EB] text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
          >
            Create Account
          </Button>
        </form>

        <p className="text-center text-[12px] text-zinc-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-blue-600 hover:text-blue-700"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupForm;
