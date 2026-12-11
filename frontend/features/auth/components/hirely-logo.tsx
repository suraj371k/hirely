import Link from "next/link";

export default function HirelyLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-1.5" aria-label="Hirely home">
      <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-blue-600 text-[11px] leading-none font-bold text-white">
        H
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-zinc-950">Hirely</span>
    </Link>
  );
}
