import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAuthIdentityAndTokens1788700000000 implements MigrationInterface {
  name = 'AddAuthIdentityAndTokens1788700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "user_type" (
        "user_type_id" SERIAL NOT NULL,
        "name" character varying(100) NOT NULL,
        "label" character varying(100) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_user_type_name" UNIQUE ("name"),
        CONSTRAINT "UQ_user_type_label" UNIQUE ("label"),
        CONSTRAINT "PK_user_type_id" PRIMARY KEY ("user_type_id")
      )
    `);

    await queryRunner.query(`
      INSERT INTO "user_type" ("name", "label")
      VALUES
        ('admin', 'Admin'),
        ('customer', 'Customer'),
        ('restaurant_user', 'Restaurant User')
    `);

    await queryRunner.query(`
      INSERT INTO "role" ("name", "label")
      SELECT 'super_admin', 'Super Admin'
      WHERE NOT EXISTS (SELECT 1 FROM "role" WHERE "name" = 'super_admin')
    `);

    await queryRunner.query(`
      INSERT INTO "role" ("name", "label")
      SELECT 'restaurant_admin', 'Restaurant Admin'
      WHERE NOT EXISTS (SELECT 1 FROM "role" WHERE "name" = 'restaurant_admin')
    `);

    await queryRunner.query(`ALTER TABLE "user" ADD "user_type_id" integer`);
    await queryRunner.query(
      `ALTER TABLE "user" ADD "phone_verified" boolean NOT NULL DEFAULT false`,
    );

    await queryRunner.query(`
      UPDATE "user"
      SET "user_type_id" = CASE
        WHEN "role" = 'restaurant' THEN (SELECT "user_type_id" FROM "user_type" WHERE "name" = 'restaurant_user')
        WHEN "role" = 'admin' THEN (SELECT "user_type_id" FROM "user_type" WHERE "name" = 'admin')
        ELSE (SELECT "user_type_id" FROM "user_type" WHERE "name" = 'customer')
      END
    `);

    await queryRunner.query(`UPDATE "user" SET "phone_verified" = true`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "user_type_id" SET NOT NULL`);
    await queryRunner.query(`
      ALTER TABLE "user"
      ADD CONSTRAINT "FK_user_user_type_id"
      FOREIGN KEY ("user_type_id") REFERENCES "user_type"("user_type_id")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE TABLE "user_role" (
        "user_id" integer NOT NULL,
        "role_id" integer NOT NULL,
        CONSTRAINT "PK_user_role" PRIMARY KEY ("user_id", "role_id"),
        CONSTRAINT "FK_user_role_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_user_role_role_id" FOREIGN KEY ("role_id") REFERENCES "role"("role_id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      INSERT INTO "user_role" ("user_id", "role_id")
      SELECT u."user_id", r."role_id"
      FROM "user" u
      INNER JOIN "role" r ON r."name" = CASE
        WHEN u."role" = 'restaurant' THEN 'restaurant_admin'
        WHEN u."role" = 'admin' THEN 'admin'
        ELSE 'customer'
      END
    `);

    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "role"`);

    await queryRunner.query(`
      CREATE TABLE "otp" (
        "otp_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "code_hash" character varying(64) NOT NULL,
        "expires_at" TIMESTAMP NOT NULL,
        "attempt_count" integer NOT NULL DEFAULT 0,
        "used_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_otp_id" PRIMARY KEY ("otp_id"),
        CONSTRAINT "FK_otp_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_otp_user_id" ON "otp" ("user_id")`);

    await queryRunner.query(`
      CREATE TABLE "refresh_token" (
        "refresh_token_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "token_hash" character varying(64) NOT NULL,
        "expires_at" TIMESTAMP NOT NULL,
        "revoked_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_refresh_token_id" PRIMARY KEY ("refresh_token_id"),
        CONSTRAINT "UQ_refresh_token_token_hash" UNIQUE ("token_hash"),
        CONSTRAINT "FK_refresh_token_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_refresh_token_user_id" ON "refresh_token" ("user_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_refresh_token_user_id"`);
    await queryRunner.query(`DROP TABLE "refresh_token"`);

    await queryRunner.query(`DROP INDEX "public"."IDX_otp_user_id"`);
    await queryRunner.query(`DROP TABLE "otp"`);

    await queryRunner.query(`ALTER TABLE "user" ADD "role" character varying(225)`);
    await queryRunner.query(`
      UPDATE "user" u
      SET "role" = (
        SELECT r."name"
        FROM "user_role" ur
        INNER JOIN "role" r ON r."role_id" = ur."role_id"
        WHERE ur."user_id" = u."user_id"
        LIMIT 1
      )
    `);

    await queryRunner.query(`DROP TABLE "user_role"`);
    await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_user_user_type_id"`);
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "phone_verified"`);
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "user_type_id"`);
    await queryRunner.query(`DROP TABLE "user_type"`);
  }
}
