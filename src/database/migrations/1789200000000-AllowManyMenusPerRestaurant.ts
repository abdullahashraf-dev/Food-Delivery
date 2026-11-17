import { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowManyMenusPerRestaurant1789200000000 implements MigrationInterface {
  name = 'AllowManyMenusPerRestaurant1789200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "menu" DROP CONSTRAINT "UQ_menu_restaurant_id"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_menu_one_active_per_restaurant" ON "menu" ("restaurant_id") WHERE "is_active" = true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_menu_one_active_per_restaurant"`);
    await queryRunner.query(
      `ALTER TABLE "menu" ADD CONSTRAINT "UQ_menu_restaurant_id" UNIQUE ("restaurant_id")`,
    );
  }
}
