import { apiClient } from "@/lib/apiClient";
import {
  CreateOrganizationInput,
  OrganizationMembersResponse,
  OrganizationResponse,
} from "./schema";

export const getMyOrganization = async (): Promise<OrganizationResponse> => {
  const res = await apiClient.get("/organizations/me");
  return res.data;
};

export const createOrganization = async (
  data: CreateOrganizationInput,
): Promise<OrganizationResponse> => {
  const res = await apiClient.post("/organizations", data);
  return res.data;
};

export const getOrganizationMembers =
  async (): Promise<OrganizationMembersResponse> => {
    const res = await apiClient.get("/organizations/members");
    return res.data;
  };
