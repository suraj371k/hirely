import * as z from "zod";

export const CreateOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters")
    .max(80, "Organization name must be no more than 80 characters"),
});

export type CreateOrganizationInput = z.infer<typeof CreateOrganizationSchema>;

export type Organization = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  role: "OWNER" | "ADMIN" | "INTERVIEWER";
  createdAt: string;
  updatedAt: string;
};

// GET /organizations/me and POST /organizations
export type OrganizationResponse = { organization: Organization | null };

// GET /organizations/members
export type OrganizationMember = {
  membershipId: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "OWNER" | "ADMIN" | "INTERVIEWER";
};

export type OrganizationMembersResponse = { members: OrganizationMember[] };
