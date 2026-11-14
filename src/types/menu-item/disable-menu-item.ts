export type DisableMenuItemInput = {
  restaurantId: number;
  menuId: number;
  itemId: number;
};

export type DisableOwnedMenuItemInput = DisableMenuItemInput & {
  userId: number;
};
