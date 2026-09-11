import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCustomerAndOrderRelations1788000000000 implements MigrationInterface {
  name = 'AddCustomerAndOrderRelations1788000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "customer" (
        "customer_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_customer_user_id" UNIQUE ("user_id"),
        CONSTRAINT "PK_customer_id" PRIMARY KEY ("customer_id")
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "customer" ADD CONSTRAINT "FK_customer_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_enum" AS ENUM('pending', 'paid', 'failed', 'refunded')`,
    );

    await queryRunner.query(`
      INSERT INTO "customer" ("user_id")
      SELECT DISTINCT "user_id" FROM "order"
      ON CONFLICT ("user_id") DO NOTHING
    `);

    await queryRunner.query(`ALTER TABLE "order" ADD "customer_id" integer`);
    await queryRunner.query(`
      UPDATE "order" o
      SET "customer_id" = c."customer_id"
      FROM "customer" c
      WHERE c."user_id" = o."user_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "customer_id" SET NOT NULL`,
    );

    await queryRunner.query(`ALTER TABLE "order" ADD "address_id" integer`);
    await queryRunner.query(`ALTER TABLE "order" ADD "payment_method_id" integer`);
    await queryRunner.query(
      `ALTER TABLE "order" ADD "payment_status" "public"."payment_status_enum"`,
    );

    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT IF EXISTS "FK_199e32a02ddc0f47cd93181d8fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT IF EXISTS "FK_order_user_id"`,
    );
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "user_id"`);

    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_order_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_order_address_id" FOREIGN KEY ("address_id") REFERENCES "address"("address_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_order_payment_method_id" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("payment_method_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_order_payment_method_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_order_address_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_order_customer_id"`,
    );

    await queryRunner.query(`ALTER TABLE "order" ADD "user_id" integer`);
    await queryRunner.query(`
      UPDATE "order" o
      SET "user_id" = c."user_id"
      FROM "customer" c
      WHERE c."customer_id" = o."customer_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_199e32a02ddc0f47cd93181d8fd" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "payment_status"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "payment_method_id"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "address_id"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "customer_id"`);

    await queryRunner.query(`DROP TYPE "public"."payment_status_enum"`);

    await queryRunner.query(
      `ALTER TABLE "customer" DROP CONSTRAINT "FK_customer_user_id"`,
    );
    await queryRunner.query(`DROP TABLE "customer"`);
  }
}
