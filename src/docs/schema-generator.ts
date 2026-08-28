import { getMetadataStorage } from 'class-validator';
import { validationMetadatasToSchemas } from 'class-validator-jsonschema';
import { ApiPropertyOptions, getApiProperties } from './api-property.decorator';

type JsonSchema = Record<string, unknown>;

const toPropertySchema = (options: ApiPropertyOptions): JsonSchema => {
  if (options.type === 'array') {
    return {
      type: 'array',
      items: { $ref: `#/components/schemas/${options.itemType?.().name}` },
      ...(options.description ? { description: options.description } : {}),
    };
  }

  return {
    ...(options.type ? { type: options.type } : {}),
    ...(options.format ? { format: options.format } : {}),
    ...(options.nullable ? { nullable: true } : {}),
    ...(options.description ? { description: options.description } : {}),
    ...(options.example !== undefined ? { example: options.example } : {}),
  };
};


const schemaFromApiProperties = (target: Function): JsonSchema => {
  const properties = getApiProperties(target);

  return {
    type: 'object',
    properties: Object.fromEntries(
      Object.entries(properties).map(([name, options]) => [
        name,
        toPropertySchema(options),
      ]),
    ),
  };
};

const requiredProperties = (target: Function): string[] =>
  getMetadataStorage()
    .getTargetValidationMetadatas(target, target.name, true, false)
    .map((metadata) => metadata.propertyName)
    .filter((name, index, all) => all.indexOf(name) === index);

/** Walks @ApiProperty array item types so nested DTOs are emitted too. */
const withNestedTargets = (targets: Function[]): Function[] => {
  const collected = new Map<string, Function>();

  const visit = (target: Function): void => {
    if (collected.has(target.name)) {
      return;
    }

    collected.set(target.name, target);

    for (const options of Object.values(getApiProperties(target))) {
      const itemType = options.itemType?.();

      if (itemType) {
        visit(itemType);
      }
    }
  };

  targets.forEach(visit);

  return [...collected.values()];
};

export const buildComponentSchemas = (targets: Function[]): Record<string, JsonSchema> => {
  const validationSchemas = validationMetadatasToSchemas({
    refPointerPrefix: '#/components/schemas/',
  }) as Record<string, JsonSchema>;

  return Object.fromEntries(
    withNestedTargets(targets).map((target) => {
      const documented = schemaFromApiProperties(target);
      const validated = validationSchemas[target.name] ?? {};
      const required = requiredProperties(target);

      return [
        target.name,
        {
          ...validated,
          ...documented,
          properties: {
            ...((validated.properties as JsonSchema) ?? {}),
            ...((documented.properties as JsonSchema) ?? {}),
          },
          ...(required.length > 0 ? { required } : {}),
        },
      ];
    }),
  );
};
