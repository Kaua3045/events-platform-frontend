import type { OrganizationMemberRoleType } from "./organization";

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type UserOrganizationMember = {
  memberId: string;
  organizationId: string;
  userId: string;
  role: OrganizationMemberRoleType;
  createdAt: string;
  updatedAt: string;
};
