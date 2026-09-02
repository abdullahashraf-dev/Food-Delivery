import '../dtos';
import { z } from 'zod';

type JsonSchema = Record<string, unknown>;

const JSON_SCHEMA_KEYS_TO_STRIP = new Set(['$schema', 'id']);

export const schemaId = (schema: z.ZodType): string => {
  const id = schema.meta()?.id;

  if (typeof id !== 'string' || id.length === 0) {
    throw new Error('OpenAPI DTO is missing meta.id');
  }

  return id;
};

const withoutJsonSchemaMeta = (schema: JsonSchema): JsonSchema =>
  Object.fromEntries(
    Object.entries(schema).filter(([key]) => !JSON_SCHEMA_KEYS_TO_STRIP.has(key)),
  );

export const toOpenApiSchema = (schema: z.ZodType): JsonSchema =>
  withoutJsonSchemaMeta(
    z.toJSONSchema(schema, { target: 'openapi-3.0' }) as JsonSchema,
  );

export const buildComponentSchemas = (): Record<string, JsonSchema> => {
  const converted = z.toJSONSchema(z.globalRegistry, {
    target: 'openapi-3.0',
    uri: (id) => `#/components/schemas/${id}`,
  });

  return Object.fromEntries(
    Object.entries(converted.schemas).map(([id, schema]) => [
      id,
      withoutJsonSchemaMeta(schema as JsonSchema),
    ]),
  );
};
