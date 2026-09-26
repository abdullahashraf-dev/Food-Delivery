import { AddressResponseDto, ListAddressesResponseDto } from '../dtos';
import { AddressView, ListAddressesResult } from '../types/address';

export const toAddress = (address: AddressView): AddressResponseDto => ({
  addressId: address.addressId,
  label: address.label,
  city: address.city,
  area: address.area,
  street: address.street,
  building: address.building,
  floor: address.floor,
  isDefault: address.isDefault,
});

export const toAddressList = (input: ListAddressesResult): ListAddressesResponseDto => ({
  customerId: input.customerId,
  addresses: input.addresses.map(toAddress),
});
