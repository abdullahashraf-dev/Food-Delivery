import 'reflect-metadata';

export interface ApiPropertyOptions {
  description?: string;
  example?: unknown;
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
  format?: string;
  nullable?: boolean;
  itemType?: () => Function;
}

const API_PROPERTIES = Symbol('api:properties');

export const ApiProperty =
  (options: ApiPropertyOptions = {}): PropertyDecorator =>
    (target, propertyKey) => {
      const ctor = target.constructor;
      const existing: Record<string, ApiPropertyOptions> =
        Reflect.getOwnMetadata(API_PROPERTIES, ctor) ?? {};

      Reflect.defineMetadata(
        API_PROPERTIES,
        { ...existing, [String(propertyKey)]: options },
        ctor,
      );
    };

export const getApiProperties = (
  target: Function,
): Record<string, ApiPropertyOptions> =>
  Reflect.getOwnMetadata(API_PROPERTIES, target) ?? {};
