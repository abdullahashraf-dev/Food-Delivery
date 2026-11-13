export type UpdateCategoryChanges = {
  title?: string;
  isActive?: boolean;
};

export type UpdateCategoryInput = UpdateCategoryChanges & {
  menuId: number;
  categoryId: number;
};

export type UpdateMenuCategoryInput = UpdateCategoryInput & {
  restaurantId: number;
  userId: number;
};
