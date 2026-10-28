import { RestaurantStatus } from '../../enums';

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

export type RegisterRestaurantResult = {
  restaurantId: number;
  name: string;
  email: string | null;
  phone: string | null;
  logoUrl: string;
  bannerUrl: string;
  status: RestaurantStatus;
  isActive: boolean;
  averageRating: string | null;
  createdAt: Date;
};
