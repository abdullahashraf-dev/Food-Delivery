import { RestaurantStatus } from '../../enums';

export type InsertRestaurantData = {
  userId: number;
  name: string;
  email: string | null;
  phone: string | null;
  logoUrl: string;
  bannerUrl: string;
  coordinates: [number, number];
  status: RestaurantStatus;
  isActive: boolean;
};
