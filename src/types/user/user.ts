export type CreateUnverifiedCustomerInput = {
  fullName: string;
  phoneNumber: string;
  password: string;
  email?: string | null;
};

export type CreateRestaurantAdminInput = {
  fullName: string;
  phoneNumber: string;
  password: string;
  email?: string | null;
};

export type InsertUserData = {
  name: string;
  phone: string;
  email: string | null;
  password: string;
  userTypeId: number;
  roleId: number;
};

export type FindUsersByPhoneOrEmailInput = {
  phone: string;
  email: string | null;
};

export type UpdateUserProfileData = {
  name?: string;
  email?: string | null;
};
