import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCartCustomerRelation1788300000000 implements MigrationInterface {
  name = 'AddCartCustomerRelation1788300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "customer" ("user_id")
      SELECT DISTINCT "user_id" FROM "cart"
      ON CONFLICT ("user_id") DO NOTHING
    `);

    await queryRunner.query(`ALTER TABLE "cart" ADD "customer_id" integer`);
    await queryRunner.query(`
      UPDATE "cart" cart
      SET "customer_id" = c."customer_id"
      FROM "customer" c
      WHERE c."user_id" = cart."user_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "cart" ALTER COLUMN "customer_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" ADD CONSTRAINT "UQ_cart_customer_id" UNIQUE ("customer_id")`,
    );

    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT IF EXISTS "FK_f091e86a234693a49084b4c2c86"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT IF EXISTS "FK_cart_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT IF EXISTS "UQ_cart_user_id"`,
    );
    await queryRunner.query(`ALTER TABLE "cart" DROP COLUMN "user_id"`);
    await queryRunner.query(
      `ALTER TABLE "cart" ADD CONSTRAINT "FK_cart_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT "FK_cart_customer_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT "UQ_cart_customer_id"`,
    );

    await queryRunner.query(`ALTER TABLE "cart" ADD "user_id" integer`);
    await queryRunner.query(`
      UPDATE "cart" cart
      SET "user_id" = c."user_id"
      FROM "customer" c
      WHERE c."customer_id" = cart."customer_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "cart" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" ADD CONSTRAINT "UQ_cart_user_id" UNIQUE ("user_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" ADD CONSTRAINT "FK_f091e86a234693a49084b4c2c86" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(`ALTER TABLE "cart" DROP COLUMN "customer_id"`);
  }
}
