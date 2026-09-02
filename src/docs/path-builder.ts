import {
  DtoSchema,
  HeaderParamDoc,
  RegisteredRoute,
  ResponseDoc,
  getRegisteredRoutes,
} from './route-registry';
import { schemaId, toOpenApiSchema } from './schema-generator';

type JsonObject = Record<string, unknown>;

const toOpenApiPath = (basePath: string, path: string): string => {
  const full = `${basePath}${path === '/' ? '' : path}`;

  return full.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
};

const pathParameters = (params: DtoSchema | undefined): JsonObject[] => {
  if (!params) {
    return [];
  }

  const json = toOpenApiSchema(params);
  const properties = (json.properties as Record<string, JsonObject> | undefined) ?? {};
  const required = new Set((json.required as string[] | undefined) ?? []);

  return Object.entries(properties).map(([name, schema]) => ({
    name,
    in: 'path',
    required: required.has(name),
    description: schema.description,
    schema,
  }));
};

const headerParameters = (headers: HeaderParamDoc[] = []): JsonObject[] =>
  headers.map((header) => ({
    name: header.name,
    in: 'header',
    required: header.required ?? true,
    description: header.description,
    schema: { type: 'string', ...(header.format ? { format: header.format } : {}) },
  }));

const requestBody = (body: DtoSchema | undefined): JsonObject | undefined => {
  if (!body) {
    return undefined;
  }

  return {
    required: true,
    content: {
      'application/json': {
        schema: { $ref: `#/components/schemas/${schemaId(body)}` },
      },
    },
  };
};

const responseSchemaRef = (response: ResponseDoc): JsonObject => {
  if (response.schema) {
    return {
      allOf: [
        { $ref: '#/components/schemas/SuccessEnvelope' },
        {
          type: 'object',
          properties: { data: { $ref: `#/components/schemas/${schemaId(response.schema)}` } },
        },
      ],
    };
  }

  if (response.message) {
    return { $ref: '#/components/schemas/MessageResponse' };
  }

  return { $ref: '#/components/schemas/ErrorResponse' };
};

const responses = (route: RegisteredRoute): JsonObject =>
  Object.fromEntries(
    Object.entries(route.responses).map(([status, response]) => [
      status,
      {
        description: response.description,
        content: {
          'application/json': { schema: responseSchemaRef(response) },
        },
      },
    ]),
  );

const operation = (route: RegisteredRoute): JsonObject => ({
  tags: [route.tag],
  summary: route.summary,
  ...(route.description ? { description: route.description } : {}),
  parameters: [...headerParameters(route.headerParams), ...pathParameters(route.params)],
  ...(requestBody(route.body) ? { requestBody: requestBody(route.body) } : {}),
  responses: responses(route),
});

export const buildPaths = (): JsonObject => {
  const paths: JsonObject = {};

  for (const route of getRegisteredRoutes()) {
    const key = toOpenApiPath(route.basePath, route.path);
    const existing = (paths[key] as JsonObject) ?? {};

    paths[key] = { ...existing, [route.method]: operation(route) };
  }

  return paths;
};
