import { Not, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Address } from '../models';
import {
  AddressFieldPatch,
  CreateAddressInput,
  UpdateAddressOptions,
} from '../types/address';

export class AddressRepository {
  private get addresses(): Repository<Address> {
    return AppDataSource.getRepository(Address);
  }

  async getById(customerId: number, addressId: number): Promise<Address | null> {
    return this.addresses.findOne({ where: { customerId, addressId } });
  }

  async listByCustomer(customerId: number): Promise<Address[]> {
    return this.addresses.find({
      where: { customerId },
      order: { isDefault: 'DESC', createdAt: 'DESC', addressId: 'DESC' },
    });
  }

  async countOtherDefaults(customerId: number, addressId: number): Promise<number> {
    return this.addresses.count({
      where: { customerId, isDefault: true, addressId: Not(addressId) },
    });
  }

  async createForCustomer(customerId: number, input: CreateAddressInput): Promise<Address> {
    return AppDataSource.transaction(async (manager) => {
      const addresses = manager.getRepository(Address);
      const activeCount = await addresses.count({ where: { customerId } });
      const isDefault = activeCount === 0 || input.isDefault === true;

      if (isDefault && activeCount > 0) {
        await this.clearActiveDefaults(addresses, customerId);
      }

      return addresses.save(
        addresses.create({
          customerId,
          label: input.label ?? null,
          city: input.city,
          area: input.area,
          street: input.street,
          building: input.building ?? null,
          floor: input.floor ?? null,
          isDefault,
        }),
      );
    });
  }

  async updateAddress(
    address: Address,
    patch: AddressFieldPatch,
    options: UpdateAddressOptions,
  ): Promise<Address> {
    return AppDataSource.transaction(async (manager) => {
      const addresses = manager.getRepository(Address);

      if (options.setAsDefault) {
        await this.clearActiveDefaults(addresses, address.customerId, address.addressId);
        address.isDefault = true;
      } else if (options.clearDefault) {
        address.isDefault = false;
      }

      Object.assign(address, patch);
      return addresses.save(address);
    });
  }

  async softDelete(address: Address): Promise<void> {
    await AppDataSource.transaction(async (manager) => {
      const addresses = manager.getRepository(Address);
      const wasDefault = address.isDefault;

      address.isDefault = false;
      await addresses.softRemove(address);

      if (!wasDefault) {
        return;
      }

      const next = await addresses.findOne({
        where: { customerId: address.customerId },
        order: { createdAt: 'DESC', addressId: 'DESC' },
      });

      if (!next) {
        return;
      }

      next.isDefault = true;
      await addresses.save(next);
    });
  }

  private async clearActiveDefaults(
    addresses: Repository<Address>,
    customerId: number,
    exceptAddressId?: number,
  ): Promise<void> {
    const query = addresses
      .createQueryBuilder()
      .update(Address)
      .set({ isDefault: false })
      .where('customer_id = :customerId', { customerId })
      .andWhere('deleted_at IS NULL');

    if (exceptAddressId !== undefined) {
      query.andWhere('address_id != :exceptAddressId', { exceptAddressId });
    }

    await query.execute();
  }
}

export const addressRepository = new AddressRepository();
