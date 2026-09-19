import { ADDRESS_ERRORS, AppError } from '../errors';
import { Address } from '../models';
import { addressRepository } from '../repositories/address.repository';

export class AddressService {
  async getCustomerAddressById(customerId: number, addressId: number): Promise<Address> {
    const address = await addressRepository.getById(customerId, addressId);

    if (!address) {
      throw AppError.notFound(ADDRESS_ERRORS.NOT_FOUND);
    }

    return address;
  }
}

export const addressService = new AddressService();
