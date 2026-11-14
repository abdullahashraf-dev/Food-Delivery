export type EnableMenuItemInput = {
  restaurantId: number;
  menuId: number;
  itemId: number;
};

export type EnableOwnedMenuItemInput = EnableMenuItemInput & {
  userId: number;
};
