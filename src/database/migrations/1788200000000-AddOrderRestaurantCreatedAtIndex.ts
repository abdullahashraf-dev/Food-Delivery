import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderRestaurantCreatedAtIndex1788200000000 implements MigrationInterface {
  name = 'AddOrderRestaurantCreatedAtIndex1788200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IDX_order_restaurant_created_at" ON "order" ("restaurant_id", "created_at")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_order_restaurant_created_at"`);
  }
}
