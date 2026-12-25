import AuthFooter from "@/features/auth/components/auth-footer";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import SignupForm from "@/features/auth/components/signup-form";

// Company (employer) signup
export default function CompanySignupPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <SignupForm role="COMPANY" />
      </main>

      <div className="px-4 pb-6">
        <AuthFooter variant="company-signup" />
      </div>
    </div>
  );
}
