import { getApiProperties } from './api-property.decorator';
import {
  DtoClass,
  HeaderParamDoc,
  RegisteredRoute,
  ResponseDoc,
  getRegisteredRoutes,
} from './route-registry';

type JsonObject = Record<string, unknown>;

const toOpenApiPath = (basePath: string, path: string): string => {
  const full = `${basePath}${path === '/' ? '' : path}`;

  return full.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
};

const pathParameters = (params: DtoClass | undefined): JsonObject[] => {
  if (!params) {
    return [];
  }

  return Object.entries(getApiProperties(params)).map(([name, options]) => ({
    name,
    in: 'path',
    required: true,
    description: options.description,
    schema: {
      ...(options.type ? { type: options.type } : {}),
      ...(options.format ? { format: options.format } : {}),
    },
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

const requestBody = (body: DtoClass | undefined): JsonObject | undefined => {
  if (!body) {
    return undefined;
  }

  return {
    required: true,
    content: {
      'application/json': {
        schema: { $ref: `#/components/schemas/${body.name}` },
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
          properties: { data: { $ref: `#/components/schemas/${response.schema.name}` } },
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
