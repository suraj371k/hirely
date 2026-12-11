import AuthFooter from "@/features/auth/components/auth-footer";
import ForgotPasswordForm from "@/features/auth/components/forgot-password-form";
import HirelyLogo from "@/features/auth/components/hirely-logo";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <ForgotPasswordForm />
      </main>

      <div className="px-4 pb-6">
        <AuthFooter showPrompt={false} />
      </div>
    </div>
  );
}
