export type CreateMenuInput = {
  restaurantId: number;
  userId: number;
};

export type CreateMenuResult = {
  menuId: number;
  restaurantId: number;
  isActive: boolean;
  createdAt: Date;
};
