import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Address } from '../models';

export class AddressRepository {
  private get addresses(): Repository<Address> {
    return AppDataSource.getRepository(Address);
  }

  async getById(customerId: number, addressId: number): Promise<Address | null> {
    return this.addresses.findOne({ where: { customerId, addressId } });
  }
}

export const addressRepository = new AddressRepository();
