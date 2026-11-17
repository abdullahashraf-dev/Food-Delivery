import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Role, User, UserType } from '../models';
import { FindUsersByPhoneOrEmailInput, InsertUserData, UpdateUserProfileData } from '../types/user';

export class UserRepository {
  private users(manager?: EntityManager): Repository<User> {
    return (manager ?? AppDataSource.manager).getRepository(User);
  }

  private roles(manager?: EntityManager): Repository<Role> {
    return (manager ?? AppDataSource.manager).getRepository(Role);
  }

  private userTypes(manager?: EntityManager): Repository<UserType> {
    return (manager ?? AppDataSource.manager).getRepository(UserType);
  }

  async findUsersByPhoneOrEmail(
    input: FindUsersByPhoneOrEmailInput,
    manager?: EntityManager,
  ): Promise<User[]> {
    const query = this.users(manager)
      .createQueryBuilder('user')
      .where('user.phone = :phone', { phone: input.phone });

    if (input.email) {
      query.orWhere('user.email = :email', { email: input.email });
    }

    return query.getMany();
  }

  async getUserByPhone(phone: string): Promise<User | null> {
    return this.users().findOne({
      where: { phone },
      relations: { customer: true, userType: true, roles: true },
    });
  }

  async findById(userId: number): Promise<User | null> {
    return this.users().findOne({
      where: { userId },
      relations: { userType: true, roles: true },
    });
  }

  async getRoleByName(name: string, manager?: EntityManager): Promise<Role | null> {
    return this.roles(manager).findOneBy({ name });
  }

  async getUserTypeByName(name: string, manager?: EntityManager): Promise<UserType | null> {
    return this.userTypes(manager).findOneBy({ name });
  }

  async insertUser(data: InsertUserData, manager?: EntityManager): Promise<User> {
    const users = this.users(manager);
    const role = await this.roles(manager).findOneBy({ roleId: data.roleId });

    if (!role) {
      throw new Error(`Role ${data.roleId} not found`);
    }

    const user = users.create({
      name: data.name,
      phone: data.phone,
      email: data.email,
      password: data.password,
      userTypeId: data.userTypeId,
      isActive: true,
      phoneVerified: false,
    });
    user.roles = [role];

    return users.save(user);
  }

  async markPhoneVerified(userId: number): Promise<void> {
    await this.users().update({ userId }, { phoneVerified: true, updatedAt: new Date() });
  }

  async updatePassword(userId: number, password: string, manager?: EntityManager): Promise<void> {
    await this.users(manager).update({ userId }, { password, updatedAt: new Date() });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.users().findOneBy({ email });
  }

  async updateProfile(userId: number, data: UpdateUserProfileData): Promise<void> {
    await this.users().update({ userId }, { ...data, updatedAt: new Date() });
  }

  async deleteUserById(userId: number): Promise<void> {
    await this.users().delete({ userId });
  }
}

export const userRepository = new UserRepository();
