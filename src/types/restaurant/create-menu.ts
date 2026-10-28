export type CreateMenuInput = {
  restaurantId: number;
  isActive?: boolean;
};

export type CreateMenuResult = {
  menuId: number;
  restaurantId: number;
  isActive: boolean;
  createdAt: Date;
};
