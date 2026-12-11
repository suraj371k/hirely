import { Suspense } from "react";
import AuthFooter from "@/features/auth/components/auth-footer";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import SetNewPasswordForm from "@/features/auth/components/set-new-password-form";

export default function SetNewPasswordPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <Suspense fallback={null}>
          <SetNewPasswordForm />
        </Suspense>
      </main>

      <div className="px-4 pb-6">
        <AuthFooter showPrompt={false} />
      </div>
    </div>
  );
}
