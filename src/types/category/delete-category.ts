export type DeleteCategoryInput = {
  menuId: number;
  categoryId: number;
};

export type DeleteMenuCategoryInput = DeleteCategoryInput & {
  restaurantId: number;
  userId: number;
};
