import AuthFooter from "@/features/auth/components/auth-footer";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import VerifyEmailForm from "@/features/auth/components/verify-email-form";
import { Suspense } from "react";

type VerifyEmailSearchParams = Promise<{
  email?: string | string[];
  role?: string | string[];
}>;

// searchParams is request-time data, so it is read here, inside <Suspense>,
// instead of at the top level of the page.
async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: VerifyEmailSearchParams;
}) {
  const { email: emailParam, role: roleParam } = await searchParams;
  const email = typeof emailParam === "string" ? emailParam : undefined;
  const signupHref = roleParam === "company" ? "/signup/company" : "/signup";

  return <VerifyEmailForm email={email} signupHref={signupHref} />;
}

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: VerifyEmailSearchParams;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <Suspense
          fallback={<p className="text-[13px] text-zinc-500">Loading...</p>}
        >
          <VerifyEmailContent searchParams={searchParams} />
        </Suspense>
      </main>

      <div className="px-4 pb-6">
        <AuthFooter showPrompt={false} />
      </div>
    </div>
  );
}
