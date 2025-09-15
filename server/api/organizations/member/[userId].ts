import type { UserOrganizationMember } from "~/server/types/user";
import { logger } from "../../../utils/logger";
import type { OrganizationMemberRoleType } from "~/server/types/organization";

type UserOrganizationMemberResponse = {
  organization_id: string;
  organization_member_id: string;
  user_id: string;
  member_role: string;
  created_at: string;
  updated_at: string;
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;
  const userId = getRouterParam(event, "userId");

  logger.debug(
    `Fetching authenticated organization user member data ${userId}`
  );
  const response = await useApi<UserOrganizationMemberResponse>(
    `/v1/organizations/members/${userId}`,
    "GET",
    {
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
      },
    }
  );

  if (response.status === "error") {
    logger.warn(`Error on fetching 
      authenticated organization user member data and returned ${response.message} - ${response.errors}`);
    return createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: UserOrganizationMember = {
    memberId: response.data.organization_member_id,
    organizationId: response.data.organization_id,
    userId: response.data.user_id,
    role: response.data.member_role as OrganizationMemberRoleType,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
  };

  logger.info(
    `Authenticated organization user member data retrived success ${JSON.stringify(
      data
    )}`
  );
  return data;
});
