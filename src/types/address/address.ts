export type AddressView = {
  addressId: number;
  label: string | null;
  city: string;
  area: string;
  street: string;
  building: string | null;
  floor: string | null;
  isDefault: boolean;
};

export type ListAddressesResult = {
  customerId: number;
  addresses: AddressView[];
};

export type CreateAddressInput = {
  label?: string | null;
  city: string;
  area: string;
  street: string;
  building?: string | null;
  floor?: string | null;
  isDefault?: boolean;
};

export type UpdateAddressInput = {
  label?: string | null;
  city?: string;
  area?: string;
  street?: string;
  building?: string | null;
  floor?: string | null;
  isDefault?: boolean;
};

export type AddressFieldPatch = {
  label?: string | null;
  city?: string;
  area?: string;
  street?: string;
  building?: string | null;
  floor?: string | null;
};

export type UpdateAddressOptions = {
  setAsDefault: boolean;
  clearDefault: boolean;
};
