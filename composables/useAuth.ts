import type { User, UserOrganizationMember } from "~/server/types/user";
import { useApi } from "~/server/utils/useApi";

export const useAuth = () => {
  const user = useState<User | null>("user", () => null); // store the user in memory
  const userOrganizationMember = useState<UserOrganizationMember | null>(
    "userOrganizationMember",
    () => null
  );
  const isLoading = ref(true);

  const fetchUser = async () => {
    isLoading.value = true;
    try {
      const response = await useApi<User>("/api/auth/me", "GET", {}, true);

      if (response.status === "error") {
        user.value = null;
        userOrganizationMember.value = null;
        isLoading.value = false;
        return;
      }

      user.value = response.data;

      try {
        const responseOrganizationMember = await useApi<UserOrganizationMember>(
          `/api/organizations/member/${response.data.id}`,
          "GET",
          {},
          true
        );

        if (responseOrganizationMember.status === "error") {
          // se for 'not found', apenas não tem org, sem afetar o user
          // TODO verificar isso
          console.log(responseOrganizationMember);
          if (responseOrganizationMember.message.includes("not found")) {
            userOrganizationMember.value = null;
          } else {
            console.error(
              "Error fetching organization member:",
              responseOrganizationMember.message
            );
            userOrganizationMember.value = null;
          }
        } else {
          userOrganizationMember.value = responseOrganizationMember.data;
        }
      } catch (orgError) {
        console.error(
          "Unexpected error fetching organization member:",
          orgError
        );
        userOrganizationMember.value = null;
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      user.value = null;
      userOrganizationMember.value = null;
    } finally {
      isLoading.value = false;
    }
  };

  return {
    user,
    userOrganizationMember,
    fetchUser,
    isAuthenticated: computed(() => !!user.value),
    isOrganization: computed(() => !!userOrganizationMember.value),
    isLoading,
  };
};
