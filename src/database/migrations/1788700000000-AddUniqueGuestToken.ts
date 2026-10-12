import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueGuestToken1788700000000 implements MigrationInterface {
  name = 'AddUniqueGuestToken1788700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_cart_guest_token" ON "cart" ("guest-token") WHERE "guest-token" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_cart_guest_token"`);
  }
}
