import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config({ quiet: true });

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  HOST: Joi.string().default('0.0.0.0'),
  PORT: Joi.number().port().default(3000),
  API_PREFIX: Joi.string().pattern(/^\/[a-zA-Z0-9/_-]*$/).default('/api/v1'),

  DATABASE_HOST: Joi.string().required(),
  DATABASE_PORT: Joi.number().port().default(5432),
  DATABASE_USER: Joi.string().required(),
  DATABASE_PASSWORD: Joi.string().allow('').required(),
  DATABASE_NAME: Joi.string().required(),
  DATABASE_LOGGING: Joi.boolean().default(false),
  DATABASE_SYNC: Joi.boolean().default(false),

  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  CORS_ORIGIN: Joi.string().default('*'),
})
  .unknown(true)
  .required();

const { value, error } = envSchema.validate(process.env, {
  abortEarly: false,
  convert: true,
});

if (error) {
  const details = error.details.map((detail) => `  - ${detail.message}`).join('\n');
  console.error(`Invalid environment variables:\n${details}`);
  process.exit(1);
}

export const env = {
  nodeEnv: value.NODE_ENV as 'development' | 'test' | 'production',
  isProduction: value.NODE_ENV === 'production',
  isDevelopment: value.NODE_ENV === 'development',
  host: value.HOST as string,
  port: value.PORT as number,
  apiPrefix: value.API_PREFIX as string,
  database: {
    host: value.DATABASE_HOST as string,
    port: value.DATABASE_PORT as number,
    username: value.DATABASE_USER as string,
    password: value.DATABASE_PASSWORD as string,
    name: value.DATABASE_NAME as string,
    logging: value.DATABASE_LOGGING as boolean,
    synchronize: value.DATABASE_SYNC as boolean,
  },
  jwt: {
    accessSecret: value.JWT_ACCESS_SECRET as string,
    accessExpiresIn: value.JWT_ACCESS_EXPIRES_IN as string,
    refreshSecret: value.JWT_REFRESH_SECRET as string,
    refreshExpiresIn: value.JWT_REFRESH_EXPIRES_IN as string,
  },
  corsOrigin: value.CORS_ORIGIN as string,
} as const;
