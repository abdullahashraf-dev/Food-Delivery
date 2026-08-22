import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1755861420000 implements MigrationInterface {
  name = 'InitialSchema1755861420000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);

    await queryRunner.query(
      `CREATE TYPE "public"."restaurant_status_enum" AS ENUM('open', 'busy', 'pause', 'closed')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum" AS ENUM('pending', 'confirmed', 'onTheWay', 'delivered', 'canceled', 'failed')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."transaction_status_enum" AS ENUM('initiated', 'pending', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded', 'expired')`,
    );

    await queryRunner.query(`
      CREATE TABLE "role" (
        "role_id" SERIAL NOT NULL,
        "name" character varying(100) NOT NULL,
        "label" character varying(100) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_role_name" UNIQUE ("name"),
        CONSTRAINT "UQ_role_label" UNIQUE ("label"),
        CONSTRAINT "PK_role_id" PRIMARY KEY ("role_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user" (
        "user_id" SERIAL NOT NULL,
        "role" character varying(225),
        "name" character varying(225),
        "phone" character varying(30),
        "email" character varying(255),
        "password" character varying(250),
        "is_active" boolean NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_user_phone" UNIQUE ("phone"),
        CONSTRAINT "UQ_user_email" UNIQUE ("email"),
        CONSTRAINT "PK_user_id" PRIMARY KEY ("user_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "address" (
        "address_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "label" character varying(50),
        "city" character varying(255) NOT NULL,
        "area" character varying(255) NOT NULL,
        "street" text NOT NULL,
        "building" character varying(50),
        "floor" character varying(50),
        "geoLocation" json,
        "is_default" boolean NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        "deleted_at" TIMESTAMP,
        CONSTRAINT "PK_address_id" PRIMARY KEY ("address_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "restaurant" (
        "restaurant_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "name" character varying(225) NOT NULL,
        "logo_url" character varying(512) NOT NULL,
        "banner_url" character varying(512) NOT NULL,
        "geoLocation" geography(Point,4326) NOT NULL,
        "status" "public"."restaurant_status_enum" NOT NULL,
        "email" character varying(255),
        "phone" character varying(30),
        "is_active" boolean NOT NULL,
        "averageRating" numeric,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "approvedAt" TIMESTAMP,
        "rejectedAt" TIMESTAMP,
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_restaurant_user_id" UNIQUE ("user_id"),
        CONSTRAINT "PK_restaurant_id" PRIMARY KEY ("restaurant_id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_restaurant_geoLocation" ON "restaurant" USING GiST ("geoLocation")`,
    );

    await queryRunner.query(`
      CREATE TABLE "menu" (
        "menu_id" SERIAL NOT NULL,
        "restaurant_id" integer NOT NULL,
        "is_active" boolean NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_menu_restaurant_id" UNIQUE ("restaurant_id"),
        CONSTRAINT "PK_menu_id" PRIMARY KEY ("menu_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "category" (
        "category_id" SERIAL NOT NULL,
        "menu_id" integer NOT NULL,
        "title" character varying(100),
        "is_active" boolean NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "PK_category_id" PRIMARY KEY ("category_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "item" (
        "item_id" SERIAL NOT NULL,
        "restaurant_id" integer NOT NULL,
        "image_path" character varying(512) NOT NULL,
        "name" character varying(100) NOT NULL,
        "description" text,
        "price" numeric(10,2) NOT NULL,
        "notes" text,
        "is_available" boolean NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        "deleted_at" TIMESTAMP,
        CONSTRAINT "PK_item_id" PRIMARY KEY ("item_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "category_items" (
        "category_id" integer NOT NULL,
        "item_id" integer NOT NULL,
        CONSTRAINT "PK_category_items" PRIMARY KEY ("category_id", "item_id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_category_items_category_id" ON "category_items" ("category_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_category_items_item_id" ON "category_items" ("item_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "cart" (
        "cart_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "total_items" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "UQ_cart_user_id" UNIQUE ("user_id"),
        CONSTRAINT "PK_cart_id" PRIMARY KEY ("cart_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "cart_item" (
        "cart_item_id" SERIAL NOT NULL,
        "cart_id" integer NOT NULL,
        "restaurant_id" integer NOT NULL,
        "item_id" integer NOT NULL,
        "quantity" integer NOT NULL,
        "price" numeric(10,2) NOT NULL,
        "total_price" numeric(10,2) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "PK_cart_item_id" PRIMARY KEY ("cart_item_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "order" (
        "order_id" SERIAL NOT NULL,
        "restaurant_id" integer NOT NULL,
        "user_id" integer NOT NULL,
        "status" "public"."order_status_enum",
        "service_fees" numeric(5,2),
        "total_amount" numeric(10,2),
        "placed_at" TIMESTAMP,
        "cancellation_info" jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "PK_order_id" PRIMARY KEY ("order_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "order_tracking" (
        "order_tracking_id" SERIAL NOT NULL,
        "order_id" integer NOT NULL,
        "status" "public"."order_status_enum",
        "order_tracking_date" TIMESTAMP NOT NULL,
        CONSTRAINT "PK_order_tracking_id" PRIMARY KEY ("order_tracking_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "order_item" (
        "order_item_id" SERIAL NOT NULL,
        "order_id" integer NOT NULL,
        "item_id" integer NOT NULL,
        "quantity" integer,
        "price" numeric(10,2),
        "total_price" numeric(10,2),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_order_item_id" PRIMARY KEY ("order_item_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "rating" (
        "rating_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "restaurant_id" integer NOT NULL,
        "order_id" integer NOT NULL,
        "rating" integer NOT NULL,
        "comment" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_rating_id" PRIMARY KEY ("rating_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "payment_method" (
        "payment_method_id" SERIAL NOT NULL,
        "method_name" character varying(20),
        "description" text,
        "icon_url" character varying(255),
        "order" integer,
        "is_active" boolean,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "PK_payment_method_id" PRIMARY KEY ("payment_method_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "payment_method_config" (
        "payment_config_id" SERIAL NOT NULL,
        "payment_method_id" integer NOT NULL,
        "gateway_config" jsonb NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "PK_payment_config_id" PRIMARY KEY ("payment_config_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "preferred_payment_method" (
        "preferred_payment_method_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "payment_config_id" integer NOT NULL,
        CONSTRAINT "PK_preferred_payment_method_id" PRIMARY KEY ("preferred_payment_method_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "transaction" (
        "transaction_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "payment_method_id" integer NOT NULL,
        "order_id" integer NOT NULL,
        "amount" numeric(10,2),
        "transaction_reference" character varying(100),
        "payment_reference" character varying(100),
        "status" "public"."transaction_status_enum",
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP,
        CONSTRAINT "PK_transaction_id" PRIMARY KEY ("transaction_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "transaction_detail" (
        "transaction_detail_id" SERIAL NOT NULL,
        "transaction_id" integer NOT NULL,
        "provider" character varying(20),
        "action" character varying(20),
        "request_payload" jsonb,
        "response_payload" jsonb,
        "success" boolean,
        "error_stack" jsonb,
        "created_at" TIMESTAMP DEFAULT now(),
        CONSTRAINT "PK_transaction_detail_id" PRIMARY KEY ("transaction_detail_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "auditing" (
        "auditing_id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "audit_event" json,
        "audit_data" json,
        "audit_date" TIMESTAMP,
        "created_at" TIMESTAMP DEFAULT now(),
        CONSTRAINT "PK_auditing_id" PRIMARY KEY ("auditing_id")
      )
    `);

    await queryRunner.query(
      `ALTER TABLE "address" ADD CONSTRAINT "FK_address_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurant" ADD CONSTRAINT "FK_restaurant_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "menu" ADD CONSTRAINT "FK_menu_restaurant_id" FOREIGN KEY ("restaurant_id") REFERENCES "restaurant"("restaurant_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "category" ADD CONSTRAINT "FK_category_menu_id" FOREIGN KEY ("menu_id") REFERENCES "menu"("menu_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "item" ADD CONSTRAINT "FK_item_restaurant_id" FOREIGN KEY ("restaurant_id") REFERENCES "restaurant"("restaurant_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "category_items" ADD CONSTRAINT "FK_category_items_category_id" FOREIGN KEY ("category_id") REFERENCES "category"("category_id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "category_items" ADD CONSTRAINT "FK_category_items_item_id" FOREIGN KEY ("item_id") REFERENCES "item"("item_id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" ADD CONSTRAINT "FK_cart_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart_item" ADD CONSTRAINT "FK_cart_item_cart_id" FOREIGN KEY ("cart_id") REFERENCES "cart"("cart_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart_item" ADD CONSTRAINT "FK_cart_item_restaurant_id" FOREIGN KEY ("restaurant_id") REFERENCES "restaurant"("restaurant_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart_item" ADD CONSTRAINT "FK_cart_item_item_id" FOREIGN KEY ("item_id") REFERENCES "item"("item_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_order_restaurant_id" FOREIGN KEY ("restaurant_id") REFERENCES "restaurant"("restaurant_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_order_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_tracking" ADD CONSTRAINT "FK_order_tracking_order_id" FOREIGN KEY ("order_id") REFERENCES "order"("order_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ADD CONSTRAINT "FK_order_item_order_id" FOREIGN KEY ("order_id") REFERENCES "order"("order_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" ADD CONSTRAINT "FK_order_item_item_id" FOREIGN KEY ("item_id") REFERENCES "item"("item_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" ADD CONSTRAINT "FK_rating_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" ADD CONSTRAINT "FK_rating_restaurant_id" FOREIGN KEY ("restaurant_id") REFERENCES "restaurant"("restaurant_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" ADD CONSTRAINT "FK_rating_order_id" FOREIGN KEY ("order_id") REFERENCES "order"("order_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_method_config" ADD CONSTRAINT "FK_payment_method_config_payment_method_id" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("payment_method_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" ADD CONSTRAINT "FK_preferred_payment_method_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" ADD CONSTRAINT "FK_preferred_payment_method_payment_config_id" FOREIGN KEY ("payment_config_id") REFERENCES "payment_method_config"("payment_config_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD CONSTRAINT "FK_transaction_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD CONSTRAINT "FK_transaction_payment_method_id" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("payment_method_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD CONSTRAINT "FK_transaction_order_id" FOREIGN KEY ("order_id") REFERENCES "order"("order_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction_detail" ADD CONSTRAINT "FK_transaction_detail_transaction_id" FOREIGN KEY ("transaction_id") REFERENCES "transaction"("transaction_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auditing" ADD CONSTRAINT "FK_auditing_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auditing" DROP CONSTRAINT "FK_auditing_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction_detail" DROP CONSTRAINT "FK_transaction_detail_transaction_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" DROP CONSTRAINT "FK_transaction_order_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" DROP CONSTRAINT "FK_transaction_payment_method_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" DROP CONSTRAINT "FK_transaction_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" DROP CONSTRAINT "FK_preferred_payment_method_payment_config_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "preferred_payment_method" DROP CONSTRAINT "FK_preferred_payment_method_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_method_config" DROP CONSTRAINT "FK_payment_method_config_payment_method_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" DROP CONSTRAINT "FK_rating_order_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" DROP CONSTRAINT "FK_rating_restaurant_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rating" DROP CONSTRAINT "FK_rating_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" DROP CONSTRAINT "FK_order_item_item_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_item" DROP CONSTRAINT "FK_order_item_order_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_tracking" DROP CONSTRAINT "FK_order_tracking_order_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_order_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_order_restaurant_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart_item" DROP CONSTRAINT "FK_cart_item_item_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart_item" DROP CONSTRAINT "FK_cart_item_restaurant_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart_item" DROP CONSTRAINT "FK_cart_item_cart_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT "FK_cart_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "category_items" DROP CONSTRAINT "FK_category_items_item_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "category_items" DROP CONSTRAINT "FK_category_items_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "item" DROP CONSTRAINT "FK_item_restaurant_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "category" DROP CONSTRAINT "FK_category_menu_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menu" DROP CONSTRAINT "FK_menu_restaurant_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurant" DROP CONSTRAINT "FK_restaurant_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "address" DROP CONSTRAINT "FK_address_user_id"`,
    );

    await queryRunner.query(`DROP TABLE "auditing"`);
    await queryRunner.query(`DROP TABLE "transaction_detail"`);
    await queryRunner.query(`DROP TABLE "transaction"`);
    await queryRunner.query(`DROP TABLE "preferred_payment_method"`);
    await queryRunner.query(`DROP TABLE "payment_method_config"`);
    await queryRunner.query(`DROP TABLE "payment_method"`);
    await queryRunner.query(`DROP TABLE "rating"`);
    await queryRunner.query(`DROP TABLE "order_item"`);
    await queryRunner.query(`DROP TABLE "order_tracking"`);
    await queryRunner.query(`DROP TABLE "order"`);
    await queryRunner.query(`DROP TABLE "cart_item"`);
    await queryRunner.query(`DROP TABLE "cart"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_category_items_item_id"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_category_items_category_id"`,
    );
    await queryRunner.query(`DROP TABLE "category_items"`);
    await queryRunner.query(`DROP TABLE "item"`);
    await queryRunner.query(`DROP TABLE "category"`);
    await queryRunner.query(`DROP TABLE "menu"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_restaurant_geoLocation"`);
    await queryRunner.query(`DROP TABLE "restaurant"`);
    await queryRunner.query(`DROP TABLE "address"`);
    await queryRunner.query(`DROP TABLE "user"`);
    await queryRunner.query(`DROP TABLE "role"`);

    await queryRunner.query(`DROP TYPE "public"."transaction_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."restaurant_status_enum"`);
  }
}
