export type CandidateNavItem = {
  title: string;
  href: string;
  // Paths that should highlight this item (e.g. the apply flow belongs to Jobs)
  match: string[];
  // Hidden from visitors who are not logged in
  requiresLogin: boolean;
};

export const candidateNavItems: CandidateNavItem[] = [
  {
    title: "Dashboard",
    href: "/candidate/dashboard",
    match: ["/candidate/dashboard"],
    requiresLogin: true,
  },
  {
    title: "Jobs",
    href: "/candidate/jobs",
    match: ["/candidate/jobs", "/candidate/apply"],
    requiresLogin: false,
  },
  {
    title: "Applications",
    href: "/candidate/applications",
    match: ["/candidate/applications"],
    requiresLogin: true,
  },
  {
    title: "Interviews",
    href: "/candidate/interviews",
    match: ["/candidate/interviews"],
    requiresLogin: true,
  },
  {
    title: "Profile",
    href: "/candidate/profile",
    match: ["/candidate/profile"],
    requiresLogin: true,
  },
];

export function isCandidateNavActive(pathname: string, item: CandidateNavItem) {
  return item.match.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}
