import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createOrganization,
  getMyOrganization,
  getOrganizationMembers,
} from "./api";

const organizationKey = ["organization", "me"];

// Where to go once the user has an organization.
const AFTER_ORGANIZATION_REDIRECT = "/admin/dashboard";

export function useMyOrganization() {
  return useQuery({
    queryKey: organizationKey,
    queryFn: getMyOrganization,
    retry: false,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: (data) => {
      queryClient.setQueryData(organizationKey, data);
      router.replace(AFTER_ORGANIZATION_REDIRECT);
    },
  });
}

export function useOrganizationMembers() {
  return useQuery({
    queryKey: ["organization", "members"],
    queryFn: getOrganizationMembers,
    retry: false,
  });
}

export { AFTER_ORGANIZATION_REDIRECT };
