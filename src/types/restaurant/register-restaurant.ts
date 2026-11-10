export type RegisterRestaurantOwnerInput = {
  fullName: string;
  phoneNumber: string;
  password: string;
  email?: string | null;
};

export type RegisterRestaurantPlaceInput = {
  name: string;
  email?: string | null;
  phone?: string | null;
  logoUrl: string;
  bannerUrl: string;
  latitude: number;
  longitude: number;
};

export type RegisterRestaurantInput = {
  owner: RegisterRestaurantOwnerInput;
  restaurant: RegisterRestaurantPlaceInput;
};
