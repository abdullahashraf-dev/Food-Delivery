export type RemoveMenuItemInput = {
  restaurantId: number;
  menuId: number;
  itemId: number;
};

export type RemoveOwnedMenuItemInput = RemoveMenuItemInput & {
  userId: number;
};
