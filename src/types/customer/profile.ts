export type CustomerProfile = {
  customerId: number;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  phoneVerified: boolean;
  isActive: boolean;
};

export type UpdateCustomerProfileInput = {
  fullName?: string;
  email?: string | null;
};
