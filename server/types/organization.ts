export const OrganizationMemberRole = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
} as const;

export type OrganizationMemberRoleType =
  (typeof OrganizationMemberRole)[keyof typeof OrganizationMemberRole];
