import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddGuestTokenToCartTable1787838708112 implements MigrationInterface {
  name = 'AddGuestTokenToCartTable1787838708112';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "cart" ADD "guest-token" character varying(255)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "cart" DROP COLUMN "guest-token"`);
  }
}
