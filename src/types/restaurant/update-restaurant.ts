export type UpdateRestaurantInput = {
  name?: string;
  logoUrl?: string;
  bannerUrl?: string;
  latitude?: number;
  longitude?: number;
};

export type UpdateRestaurantData = {
  name?: string;
  logoUrl?: string;
  bannerUrl?: string;
  coordinates?: [number, number];
};
