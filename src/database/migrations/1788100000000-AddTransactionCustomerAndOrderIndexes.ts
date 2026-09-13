import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTransactionCustomerAndOrderIndexes1788100000000 implements MigrationInterface {
  name = 'AddTransactionCustomerAndOrderIndexes1788100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" RENAME TO "payment_transaction"`);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" RENAME COLUMN "transaction_id" TO "payment_transaction_id"`,
    );
    await queryRunner.query(
      `ALTER SEQUENCE "transaction_transaction_id_seq" RENAME TO "payment_transaction_payment_transaction_id_seq"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" RENAME CONSTRAINT "PK_transaction_id" TO "PK_payment_transaction_id"`,
    );

    await queryRunner.query(`ALTER TABLE "payment_transaction" ADD "customer_id" integer`);
    await queryRunner.query(`
      UPDATE "payment_transaction" t
      SET "customer_id" = c."customer_id"
      FROM "customer" c
      WHERE c."user_id" = t."user_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "customer_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" DROP CONSTRAINT "FK_b4a3d92d5dde30f3ab5c34c5862"`,
    );
    await queryRunner.query(`ALTER TABLE "payment_transaction" DROP COLUMN "user_id"`);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ADD CONSTRAINT "FK_payment_transaction_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(`ALTER TABLE "payment_transaction" ADD "metadata" jsonb`);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ADD "provider_payment_id" character varying(150)`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ADD "idempotency_key" character varying(150)`,
    );
    await queryRunner.query(
      `UPDATE "payment_transaction" SET "idempotency_key" = gen_random_uuid()::text WHERE "idempotency_key" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "idempotency_key" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ADD CONSTRAINT "UQ_payment_transaction_idempotency_key" UNIQUE ("idempotency_key")`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" DROP COLUMN "payment_reference"`,
    );
    await queryRunner.query(
      `UPDATE "payment_transaction" SET "amount" = 0 WHERE "amount" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "amount" SET NOT NULL`,
    );
    await queryRunner.query(
      `UPDATE "payment_transaction" SET "status" = 'pending' WHERE "status" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "status" SET DEFAULT 'pending'`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "status" SET NOT NULL`,
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_order_order_id_created_at" ON "order" ("order_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_order_customer_created_at" ON "order" ("customer_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_order_status_created_at" ON "order" ("status", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_order_item_order_id_item_id" ON "order_item" ("order_id", "item_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_order_item_order_id_item_id"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_order_status_created_at"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_order_customer_created_at"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_order_order_id_created_at"`);

    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "status" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "amount" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ADD "payment_reference" character varying(100)`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" DROP CONSTRAINT "UQ_payment_transaction_idempotency_key"`,
    );
    await queryRunner.query(`ALTER TABLE "payment_transaction" DROP COLUMN "idempotency_key"`);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" DROP COLUMN "provider_payment_id"`,
    );
    await queryRunner.query(`ALTER TABLE "payment_transaction" DROP COLUMN "metadata"`);

    await queryRunner.query(
      `ALTER TABLE "payment_transaction" DROP CONSTRAINT "FK_payment_transaction_customer_id"`,
    );
    await queryRunner.query(`ALTER TABLE "payment_transaction" ADD "user_id" integer`);
    await queryRunner.query(`
      UPDATE "payment_transaction" t
      SET "user_id" = c."user_id"
      FROM "customer" c
      WHERE c."customer_id" = t."customer_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "payment_transaction" DROP COLUMN "customer_id"`);
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" ADD CONSTRAINT "FK_b4a3d92d5dde30f3ab5c34c5862" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "payment_transaction" RENAME CONSTRAINT "PK_payment_transaction_id" TO "PK_transaction_id"`,
    );
    await queryRunner.query(
      `ALTER SEQUENCE "payment_transaction_payment_transaction_id_seq" RENAME TO "transaction_transaction_id_seq"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_transaction" RENAME COLUMN "payment_transaction_id" TO "transaction_id"`,
    );
    await queryRunner.query(`ALTER TABLE "payment_transaction" RENAME TO "transaction"`);
  }
}
