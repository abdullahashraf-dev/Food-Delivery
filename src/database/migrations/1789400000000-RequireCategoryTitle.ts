import { MigrationInterface, QueryRunner } from 'typeorm';

export class RequireCategoryTitle1789400000000 implements MigrationInterface {
  name = 'RequireCategoryTitle1789400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "category" ALTER COLUMN "title" SET NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "category" ALTER COLUMN "title" DROP NOT NULL`);
  }
}
