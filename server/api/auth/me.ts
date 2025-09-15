import type { User } from "~/server/types/user";
import { logger } from "../../utils/logger";

type UserResponse = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;

  logger.debug(`Fetching authenticated user data ${session?.id}`);
  const response = await useApi<UserResponse>("/v1/users/me", "GET", {
    headers: {
      Authorization: `Bearer ${session?.accessToken}`,
    },
  });

  if (response.status === "error") {
    logger.warn(
      `Error on fetching authenticated user data ${response.message} and ${response.errors}`
    );
    return createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: User = {
    id: response.data.id,
    firstName: response.data.first_name,
    lastName: response.data.last_name,
    email: response.data.email,
  };

  logger.info(`Authenticated user data retrived success ${data}`);
  return data;
});
