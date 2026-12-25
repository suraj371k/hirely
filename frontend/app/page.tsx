import { redirect, RedirectType } from "next/navigation";

export default function Home() {
  redirect("/candidate/jobs", RedirectType.replace);
}
