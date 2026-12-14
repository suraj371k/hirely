import AuthFooter from "@/features/auth/components/auth-footer";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import CreateOrganizationForm from "@/features/organization/components/create-organization-form";

export default function CreateOrganizationPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className="px-5 py-4 sm:px-6 sm:py-5">
        <HirelyLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10">
        <CreateOrganizationForm />
      </main>

      <div className="px-4 pb-6">
        <AuthFooter />
      </div>
    </div>
  );
}
