import type { EntityManager } from 'typeorm';
import { RoleName, UserTypeName } from '../enums';
import { AppError, AUTH_ERRORS } from '../errors';
import { User } from '../models';
import { userRepository } from '../repositories/user.repository';
import { hashPassword, normalizeEmail } from '../shared';
import {
  CreateRestaurantAdminInput,
  CreateUnverifiedCustomerInput,
  UpdateUserProfileData,
} from '../types/user';

export class UserService {
  async checkPhoneAndEmailAreAvailable(
    phoneNumber: string,
    email: string | null | undefined,
    manager?: EntityManager,
  ): Promise<void> {
    const normalizedEmail = normalizeEmail(email);
    const users = await userRepository.findUsersByPhoneOrEmail(
      {
        phone: phoneNumber,
        email: normalizedEmail,
      },
      manager,
    );

    this.checkIsPhoneTaken(users, phoneNumber);
    this.checkIsEmailTaken(users, normalizedEmail);
  }

  private checkIsPhoneTaken(users: User[], phoneNumber: string): void {
    if (users.some((user) => user.phone === phoneNumber)) {
      throw AppError.conflict(AUTH_ERRORS.PHONE_ALREADY_REGISTERED);
    }
  }

  private checkIsEmailTaken(users: User[], email: string | null): void {
    if (email && users.some((user) => user.email === email)) {
      throw AppError.conflict(AUTH_ERRORS.EMAIL_ALREADY_REGISTERED);
    }
  }

  async createUserWithTypeCustomer(
    input: CreateUnverifiedCustomerInput,
    manager?: EntityManager,
  ): Promise<User> {
    const userType = await userRepository.getUserTypeByName(UserTypeName.CUSTOMER, manager);
    const role = await userRepository.getRoleByName(RoleName.CUSTOMER, manager);

    if (!userType || !role) {
      throw new Error('Customer identity is not seeded');
    }

    return userRepository.insertUser(
      {
        name: input.fullName,
        phone: input.phoneNumber,
        email: normalizeEmail(input.email),
        password: await hashPassword(input.password),
        userTypeId: userType.userTypeId,
        roleId: role.roleId,
      },
      manager,
    );
  }

  async createUserWithTypeRestaurantAdmin(
    input: CreateRestaurantAdminInput,
    manager?: EntityManager,
  ): Promise<User> {
    const userType = await userRepository.getUserTypeByName(UserTypeName.RESTAURANT_USER, manager);
    const role = await userRepository.getRoleByName(RoleName.RESTAURANT_ADMIN, manager);

    if (!userType || !role) {
      throw new Error('Restaurant admin identity is not seeded');
    }

    return userRepository.insertUser(
      {
        name: input.fullName,
        phone: input.phoneNumber,
        email: normalizeEmail(input.email),
        password: await hashPassword(input.password),
        userTypeId: userType.userTypeId,
        roleId: role.roleId,
      },
      manager,
    );
  }

  async getUserByPhone(phoneNumber: string): Promise<User> {
    const user = await this.findUserByPhone(phoneNumber);

    if (!user) {
      throw AppError.unauthorized(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    return user;
  }

  async findUserByPhone(phoneNumber: string): Promise<User | null> {
    return userRepository.getUserByPhone(phoneNumber);
  }

  async getUserById(userId: number): Promise<User | null> {
    return userRepository.findById(userId);
  }

  async replacePassword(userId: number, password: string, manager?: EntityManager): Promise<void> {
    await userRepository.updatePassword(userId, await hashPassword(password), manager);
  }

  async checkEmailIsAvailable(email: string | null, userId: number): Promise<void> {
    if (!email) {
      return;
    }

    const user = await userRepository.getUserByEmail(email);

    if (user && user.userId !== userId) {
      throw AppError.conflict(AUTH_ERRORS.EMAIL_ALREADY_REGISTERED);
    }
  }

  async updateProfile(userId: number, data: UpdateUserProfileData): Promise<void> {
    await userRepository.updateProfile(userId, data);
  }

  async markPhoneVerified(userId: number): Promise<void> {
    await userRepository.markPhoneVerified(userId);
  }

  async deleteUserById(userId: number): Promise<void> {
    await userRepository.deleteUserById(userId);
  }
}

export const userService = new UserService();
