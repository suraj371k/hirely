import AuthFooter from "@/features/auth/components/auth-footer";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import LoginForm from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <LoginForm />
      </main>

      <div className="px-4 pb-6">
        <AuthFooter variant="login" />
      </div>
    </div>
  );
}
