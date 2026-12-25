import Link from "next/link";

const footerLinks = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Help", href: "/help" },
];

const linkClassName =
  "font-medium text-zinc-800 underline underline-offset-2 hover:text-zinc-950";

export default function AuthFooter({
  variant = "signup",
  showPrompt = true,
}: {
  // signup: candidate signup page, company-signup: company signup page
  variant?: "signup" | "company-signup" | "login";
  showPrompt?: boolean;
}) {
  const prompt =
    variant === "login" ? (
      <>
        New here?{" "}
        <Link href="/signup" className={linkClassName}>
          Create a candidate account
        </Link>{" "}
        or{" "}
        <Link href="/signup/company" className={linkClassName}>
          a company account
        </Link>
      </>
    ) : variant === "company-signup" ? (
      <>
        Looking for a job?{" "}
        <Link href="/signup" className={linkClassName}>
          Create a candidate account
        </Link>
      </>
    ) : (
      <>
        Hiring for a company?{" "}
        <Link href="/signup/company" className={linkClassName}>
          Create a company account
        </Link>
      </>
    );

  return (
    <footer className="space-y-2 text-center">
      {showPrompt ? <p className="text-[11px] text-zinc-500">{prompt}</p> : null}
      <nav aria-label="Footer" className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
        {footerLinks.map((link, index) => (
          <span key={link.label} className="flex items-center gap-1.5">
            {index > 0 ? <span aria-hidden="true">·</span> : null}
            <Link href={link.href} className="hover:text-zinc-600">
              {link.label}
            </Link>
          </span>
        ))}
      </nav>
    </footer>
  );
}
