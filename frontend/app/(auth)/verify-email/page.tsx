import AuthFooter from "@/features/auth/components/auth-footer";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import VerifyEmailForm from "@/features/auth/components/verify-email-form";
import { Suspense } from "react";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email: emailParam } = await searchParams;
  const email = typeof emailParam === "string" ? emailParam : undefined;

  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <Suspense fallback={<p>loading...</p>}>
          <VerifyEmailForm email={email} />
        </Suspense>
      </main>

      <div className="px-4 pb-6">
        <AuthFooter showPrompt={false} />
      </div>
    </div>
  );
}
