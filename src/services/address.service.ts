import { ADDRESS_ERRORS, AppError } from '../errors';
import { Address } from '../models';
import { addressRepository } from '../repositories';

export class AddressService {
  async getById(customerId: number, addressId: number): Promise<Address> {
    const address = await addressRepository.getById(customerId, addressId);

    if (!address) {
      throw AppError.notFound(ADDRESS_ERRORS.NOT_FOUND);
    }

    return address;
  }
}

export const addressService = new AddressService();
