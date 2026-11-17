import { MigrationInterface, QueryRunner } from 'typeorm';

export class UniqueCategoryTitlePerMenu1789300000000 implements MigrationInterface {
  name = 'UniqueCategoryTitlePerMenu1789300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "category" ADD CONSTRAINT "UQ_category_menu_id_title" UNIQUE ("menu_id", "title")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "category" DROP CONSTRAINT "UQ_category_menu_id_title"`);
  }
}
