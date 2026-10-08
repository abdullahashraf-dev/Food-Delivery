import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRatingOrderUniqueAndRatingRange1788800000000
  implements MigrationInterface
{
  name = 'AddRatingOrderUniqueAndRatingRange1788800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "rating" ADD CONSTRAINT "UQ_rating_order_id" UNIQUE ("order_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" ADD CONSTRAINT "CHK_rating_range" CHECK ("rating" >= 1 AND "rating" <= 5)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "rating" DROP CONSTRAINT "CHK_rating_range"`);
    await queryRunner.query(`ALTER TABLE "rating" DROP CONSTRAINT "UQ_rating_order_id"`);
  }
}
