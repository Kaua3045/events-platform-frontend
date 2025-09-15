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
    try {
      const response = await useApi<User>("/api/auth/me", "GET", {}, true);

      if (response.status === "error") {
        user.value = null;
        return;
      }

      const responseOrganizationMember = await useApi<UserOrganizationMember>(
        `/api/organizations/member/${response.data.id}`,
        "GET",
        {},
        true
      );

      if (
        responseOrganizationMember.status === "error" &&
        responseOrganizationMember.message.includes("not found")
      ) {
        userOrganizationMember.value = null;
        user.value = response.data;
        isLoading.value = false;
        return;
      }

      if (responseOrganizationMember.status === "error") {
        userOrganizationMember.value = null;
        user.value = null;
        return;
      }

      userOrganizationMember.value = responseOrganizationMember.data;
      user.value = response.data;
      isLoading.value = false;
    } catch (error) {
      // TODO send error to sentry example
      console.error("Error fetching user:", error);
      user.value = null;
      userOrganizationMember.value = null;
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
