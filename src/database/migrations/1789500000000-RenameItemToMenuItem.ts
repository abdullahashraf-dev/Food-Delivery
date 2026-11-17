import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameItemToMenuItem1789500000000 implements MigrationInterface {
  name = 'RenameItemToMenuItem1789500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "item" RENAME TO "menu_item"`);
    await queryRunner.query(`ALTER TABLE "menu_item" ADD "menu_id" integer`);
    await queryRunner.query(
      `UPDATE "menu_item" AS menu_item
       SET "menu_id" = (
         SELECT MIN(category."menu_id")
         FROM "category_items" AS link
         INNER JOIN "category" AS category ON category."category_id" = link."category_id"
         WHERE link."item_id" = menu_item."item_id"
       )`,
    );
    await queryRunner.query(
      `DELETE FROM "category_items" AS link
       USING "category" AS category, "menu_item" AS menu_item
       WHERE link."category_id" = category."category_id"
         AND link."item_id" = menu_item."item_id"
         AND category."menu_id" <> menu_item."menu_id"`,
    );
    await queryRunner.query(`ALTER TABLE "menu_item" ALTER COLUMN "menu_id" SET NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "menu_item" ADD CONSTRAINT "FK_menu_item_menu_id" FOREIGN KEY ("menu_id") REFERENCES "menu"("menu_id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_menu_item_menu_id" ON "menu_item" ("menu_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_menu_item_menu_id"`);
    await queryRunner.query(`ALTER TABLE "menu_item" DROP CONSTRAINT "FK_menu_item_menu_id"`);
    await queryRunner.query(`ALTER TABLE "menu_item" DROP COLUMN "menu_id"`);
    await queryRunner.query(`ALTER TABLE "menu_item" RENAME TO "item"`);
  }
}
