import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderPreparingStatus1789000000000 implements MigrationInterface {
  name = 'AddOrderPreparingStatus1789000000000';

  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum" ADD VALUE IF NOT EXISTS 'preparing'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE "public"."order_status_enum" RENAME TO "order_status_enum_old"`);
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum" AS ENUM('pending', 'confirmed', 'onTheWay', 'delivered', 'canceled', 'failed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" TYPE "public"."order_status_enum" USING "status"::"text"::"public"."order_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_tracking" ALTER COLUMN "status" TYPE "public"."order_status_enum" USING "status"::"text"::"public"."order_status_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."order_status_enum_old"`);
  }
}
