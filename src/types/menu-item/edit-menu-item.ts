export type EditMenuItemChanges = {
  name?: string;
  price?: string;
  imagePath?: string;
  description?: string | null;
  notes?: string | null;
  categoryIds?: number[];
};

export type EditMenuItemInput = EditMenuItemChanges & {
  restaurantId: number;
  menuId: number;
  itemId: number;
};

export type EditOwnedMenuItemInput = EditMenuItemInput & {
  userId: number;
};
