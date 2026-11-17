import { ADDRESS_ERRORS, AppError } from '../errors';
import { Address } from '../models';
import { addressRepository } from '../repositories/address.repository';
import {
  AddressFieldPatch,
  AddressView,
  CreateAddressInput,
  ListAddressesResult,
  UpdateAddressInput,
} from '../types/address';

const toAddressView = (address: Address): AddressView => ({
  addressId: address.addressId,
  label: address.label,
  city: address.city,
  area: address.area,
  street: address.street,
  building: address.building,
  floor: address.floor,
  isDefault: address.isDefault,
});

const toFieldPatch = (input: UpdateAddressInput): AddressFieldPatch => {
  const patch: AddressFieldPatch = {};

  if (input.label !== undefined) {
    patch.label = input.label;
  }
  if (input.city !== undefined) {
    patch.city = input.city;
  }
  if (input.area !== undefined) {
    patch.area = input.area;
  }
  if (input.street !== undefined) {
    patch.street = input.street;
  }
  if (input.building !== undefined) {
    patch.building = input.building;
  }
  if (input.floor !== undefined) {
    patch.floor = input.floor;
  }

  return patch;
};

export class AddressService {
  async getCustomerAddressById(customerId: number, addressId: number): Promise<Address> {
    const address = await addressRepository.getById(customerId, addressId);

    if (!address) {
      throw AppError.notFound(ADDRESS_ERRORS.NOT_FOUND);
    }

    return address;
  }

  async getCustomerAddresses(customerId: number): Promise<ListAddressesResult> {
    const addresses = await addressRepository.listByCustomer(customerId);

    return {
      customerId,
      addresses: addresses.map(toAddressView),
    };
  }

  async create(customerId: number, input: CreateAddressInput): Promise<AddressView> {
    const address = await addressRepository.createForCustomer(customerId, input);

    return toAddressView(address);
  }

  async update(
    customerId: number,
    addressId: number,
    input: UpdateAddressInput,
  ): Promise<AddressView> {
    if (Object.keys(input).length === 0) {
      throw AppError.badRequest(ADDRESS_ERRORS.EMPTY_UPDATE);
    }

    const address = await this.getCustomerAddressById(customerId, addressId);

    if (input.isDefault === false && address.isDefault) {
      const otherDefaults = await addressRepository.countOtherDefaults(customerId, addressId);

      if (otherDefaults === 0) {
        throw AppError.conflict(ADDRESS_ERRORS.CANNOT_CLEAR_ONLY_DEFAULT);
      }
    }

    const updated = await addressRepository.updateAddress(address, toFieldPatch(input), {
      setAsDefault: input.isDefault === true,
      clearDefault: input.isDefault === false,
    });

    return toAddressView(updated);
  }

  async remove(customerId: number, addressId: number): Promise<AddressView> {
    const address = await this.getCustomerAddressById(customerId, addressId);
    const view = toAddressView(address);

    await addressRepository.softDelete(address);

    return view;
  }

  async setDefault(customerId: number, addressId: number): Promise<AddressView> {
    const address = await this.getCustomerAddressById(customerId, addressId);

    if (address.isDefault) {
      return toAddressView(address);
    }

    const updated = await addressRepository.updateAddress(address, {}, {
      setAsDefault: true,
      clearDefault: false,
    });

    return toAddressView(updated);
  }
}

export const addressService = new AddressService();
