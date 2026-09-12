import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderPlaceOrderColumns1788400000000 implements MigrationInterface {
  name = 'AddOrderPlaceOrderColumns1788400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" ADD "delivery_address_snapshot" jsonb NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "order" ADD "confirmed_at" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "order" ADD "cancelled_at" TIMESTAMP`);
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "address_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "payment_method_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "service_fees" SET DEFAULT '0.00'`,
    );

    await queryRunner.query(
      `ALTER TABLE "order_item" ADD "item_name" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" RENAME COLUMN "price" TO "unit_price"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ALTER COLUMN "quantity" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ALTER COLUMN "unit_price" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ALTER COLUMN "total_price" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order_item" ALTER COLUMN "total_price" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ALTER COLUMN "unit_price" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ALTER COLUMN "quantity" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" RENAME COLUMN "unit_price" TO "price"`,
    );
    await queryRunner.query(`ALTER TABLE "order_item" DROP COLUMN "item_name"`);

    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "service_fees" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "payment_method_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "address_id" DROP NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "cancelled_at"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "confirmed_at"`);
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "delivery_address_snapshot"`,
    );
  }
}
