import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAddressCustomerRelation1788200000000 implements MigrationInterface {
  name = 'AddAddressCustomerRelation1788200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "customer" ("user_id")
      SELECT DISTINCT "user_id" FROM "address"
      ON CONFLICT ("user_id") DO NOTHING
    `);

    await queryRunner.query(`ALTER TABLE "address" ADD "customer_id" integer`);
    await queryRunner.query(`
      UPDATE "address" a
      SET "customer_id" = c."customer_id"
      FROM "customer" c
      WHERE c."user_id" = a."user_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "address" ALTER COLUMN "customer_id" SET NOT NULL`,
    );

    await queryRunner.query(
      `ALTER TABLE "address" DROP CONSTRAINT IF EXISTS "FK_35cd6c3fafec0bb5d072e24ea20"`,
    );
    await queryRunner.query(
      `ALTER TABLE "address" DROP CONSTRAINT IF EXISTS "FK_address_user_id"`,
    );
    await queryRunner.query(`ALTER TABLE "address" DROP COLUMN "user_id"`);
    await queryRunner.query(
      `ALTER TABLE "address" ADD CONSTRAINT "FK_address_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "address" DROP CONSTRAINT "FK_address_customer_id"`,
    );

    await queryRunner.query(`ALTER TABLE "address" ADD "user_id" integer`);
    await queryRunner.query(`
      UPDATE "address" a
      SET "user_id" = c."user_id"
      FROM "customer" c
      WHERE c."customer_id" = a."customer_id"
    `);
    await queryRunner.query(
      `ALTER TABLE "address" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "address" ADD CONSTRAINT "FK_35cd6c3fafec0bb5d072e24ea20" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    await queryRunner.query(`ALTER TABLE "address" DROP COLUMN "customer_id"`);
  }
}
