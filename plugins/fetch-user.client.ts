import { useAuth } from "~/composables/useAuth";

export default defineNuxtPlugin(async () => {
  console.log("Plugin fetching user");
  const { fetchUser, user, userOrganizationMember, isOrganization } = useAuth();

  // Verifica se já buscou, ou se o user já existe
  if (isOrganization && (!user.value || !userOrganizationMember.value)) {
    console.log("Plugin fetching user and user member organization");
    await fetchUser();
    return;
  }

  if (!user.value) {
    console.log("Plugin fetching user");
    await fetchUser();
    return;
  }
});
