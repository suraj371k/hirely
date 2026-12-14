"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthHeader from "@/features/auth/components/auth-header";
import { getErrorMessage } from "@/features/auth/utils/utils";
import {
  AFTER_ORGANIZATION_REDIRECT,
  useCreateOrganization,
  useMyOrganization,
} from "../hooks";
import { CreateOrganizationInput, CreateOrganizationSchema } from "../schema";

const inputClassName =
  "h-9 rounded-md border-zinc-300 bg-white text-[13px] text-zinc-900 shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15";

const CreateOrganizationForm = () => {
  const router = useRouter();
  const { data, error: loadError, isLoading } = useMyOrganization();
  const {
    mutate: create,
    isPending,
    isSuccess,
    error,
  } = useCreateOrganization();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateOrganizationInput>({
    resolver: zodResolver(CreateOrganizationSchema),
  });

  const hasOrganization = Boolean(data?.organization);
  const isUnauthenticated =
    isAxiosError(loadError) && loadError.response?.status === 401;

  // Already has an organization -> nothing to create, go home.
  // Not logged in -> go to login.
  useEffect(() => {
    if (hasOrganization) router.replace(AFTER_ORGANIZATION_REDIRECT);
    else if (isUnauthenticated) router.replace("/login");
  }, [hasOrganization, isUnauthenticated, router]);

  const onSubmit: SubmitHandler<CreateOrganizationInput> = (values) => {
    create(values);
  };

  if (isLoading || hasOrganization || isUnauthenticated) {
    return <p className="text-[13px] text-zinc-500">Loading...</p>;
  }

  return (
    <div className="w-full max-w-88 space-y-5">
      <AuthHeader
        heading="Create your organization"
        paragraph="Set up your company to start creating interviews and inviting your team."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="name"
            className="text-[13px] font-medium text-zinc-900"
          >
            Organization name
          </Label>
          <Input
            id="name"
            type="text"
            autoComplete="organization"
            placeholder="Acme Inc."
            className={inputClassName}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-[11px] text-red-500">{errors.name.message}</p>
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
          {isPending || isSuccess ? "Creating..." : "Create organization"}
        </Button>
      </form>
    </div>
  );
};

export default CreateOrganizationForm;
