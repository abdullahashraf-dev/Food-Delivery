export type AddMenuItemData = {
  restaurantId: number;
  menuId: number;
  name: string;
  price: string;
  imagePath: string;
  description: string | null;
  notes: string | null;
  categoryIds: number[];
};

export type AddMenuItemInput = {
  restaurantId: number;
  menuId: number;
  name: string;
  price: string;
  imagePath: string;
  description: string | null;
  notes: string | null;
  categoryIds: number[];
};

export type AddOwnedMenuItemInput = AddMenuItemInput & {
  userId: number;
};
