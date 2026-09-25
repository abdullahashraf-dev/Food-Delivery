import { MigrationInterface, QueryRunner } from 'typeorm';

export class PaymentMethodConfigJsonbAndPreferredCustomer1788500000000
  implements MigrationInterface
{
  name = 'PaymentMethodConfigJsonbAndPreferredCustomer1788500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "payment_method" ADD "config" jsonb NOT NULL DEFAULT '{}'`,
    );

    await queryRunner.query(`
      UPDATE "payment_method" pm
      SET "config" = pmc."gateway_config"
      FROM (
        SELECT DISTINCT ON ("payment_method_id")
          "payment_method_id",
          "gateway_config"
        FROM "payment_method_config"
        ORDER BY "payment_method_id", "payment_config_id"
      ) pmc
      WHERE pmc."payment_method_id" = pm."payment_method_id"
    `);

    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" DROP CONSTRAINT IF EXISTS "FK_1d9dd3f77821a78e694cebb8bb3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" DROP CONSTRAINT IF EXISTS "FK_e0d2c30b428cb2904afec864e78"`,
    );
    await queryRunner.query(`DROP TABLE "preferred_payment_method"`);

    await queryRunner.query(
      `ALTER TABLE "payment_method_config" DROP CONSTRAINT IF EXISTS "FK_6755f4c97808d5c3b7be4e885ce"`,
    );
    await queryRunner.query(`DROP TABLE "payment_method_config"`);

    await queryRunner.query(`
      CREATE TABLE "preferred_payment_method" (
        "preferred_payment_method_id" SERIAL NOT NULL,
        "customer_id" integer NOT NULL,
        "payment_method_id" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP DEFAULT now(),
        CONSTRAINT "PK_preferred_payment_method_id" PRIMARY KEY ("preferred_payment_method_id"),
        CONSTRAINT "UQ_preferred_payment_method_customer_id" UNIQUE ("customer_id")
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" ADD CONSTRAINT "FK_preferred_payment_method_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" ADD CONSTRAINT "FK_preferred_payment_method_payment_method_id" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("payment_method_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" DROP CONSTRAINT "FK_preferred_payment_method_payment_method_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" DROP CONSTRAINT "FK_preferred_payment_method_customer_id"`,
    );
    await queryRunner.query(`DROP TABLE "preferred_payment_method"`);

    await queryRunner.query(`
      CREATE TABLE "payment_method_config" (
        "payment_config_id" SERIAL NOT NULL,
        "payment_method_id" integer NOT NULL,
        "gateway_config" jsonb NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP DEFAULT now(),
        CONSTRAINT "PK_payment_config_id" PRIMARY KEY ("payment_config_id")
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "payment_method_config" ADD CONSTRAINT "FK_6755f4c97808d5c3b7be4e885ce" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("payment_method_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`
      INSERT INTO "payment_method_config" ("payment_method_id", "gateway_config")
      SELECT "payment_method_id", "config"
      FROM "payment_method"
      WHERE "config" <> '{}'::jsonb
    `);

    await queryRunner.query(`
      CREATE TABLE "preferred_payment_method" (
        "preferred_payment_method_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "payment_config_id" integer NOT NULL,
        CONSTRAINT "PK_preferred_payment_method_id" PRIMARY KEY ("preferred_payment_method_id")
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" ADD CONSTRAINT "FK_e0d2c30b428cb2904afec864e78" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" ADD CONSTRAINT "FK_1d9dd3f77821a78e694cebb8bb3" FOREIGN KEY ("payment_config_id") REFERENCES "payment_method_config"("payment_config_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(`ALTER TABLE "payment_method" DROP COLUMN "config"`);
  }
}
