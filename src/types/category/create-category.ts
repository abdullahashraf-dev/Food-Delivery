export type CreateCategoryInput = {
  menuId: number;
  title: string;
};

export type CreateMenuCategoryInput = CreateCategoryInput & {
  restaurantId: number;
  userId: number;
};
