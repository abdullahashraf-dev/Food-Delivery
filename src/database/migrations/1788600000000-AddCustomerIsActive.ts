import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCustomerIsActive1788600000000 implements MigrationInterface {
  name = 'AddCustomerIsActive1788600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customer" ADD "is_active" boolean NOT NULL DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customer" DROP COLUMN "is_active"`);
  }
}
