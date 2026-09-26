import { Router } from 'express';
import { addressController } from '../controllers';
import { registry } from '../docs/registry';
import {
  AddressIdParamsDto,
  AddressResponseDto,
  CreateAddressDto,
  CustomerIdOpenApiHeaders,
  ErrorResponseDto,
  ListAddressesResponseDto,
  UpdateAddressDto,
  successResponse,
} from '../dtos';
import { requireCustomerHeader, validateRequest } from '../middlewares';

const addressRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/addresses',
  tags: ['Addresses'],
  summary: 'List customer addresses',
  description:
    'Returns active delivery addresses for the authenticated customer, default first. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
  },
  responses: {
    200: {
      description: 'Active addresses',
      content: { 'application/json': { schema: successResponse(ListAddressesResponseDto) } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Account is deactivated',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

addressRoutes.get('/', requireCustomerHeader, addressController.listAddresses);

registry.registerPath({
  method: 'post',
  path: '/addresses',
  tags: ['Addresses'],
  summary: 'Create a customer address',
  description:
    'Creates a delivery address. The first address is the default. Setting isDefault clears other defaults in one transaction.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: CreateAddressDto } },
    },
  },
  responses: {
    201: {
      description: 'Address created',
      content: { 'application/json': { schema: successResponse(AddressResponseDto) } },
    },
    400: {
      description: 'Invalid request body',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Account is deactivated',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

addressRoutes.post(
  '/',
  requireCustomerHeader,
  validateRequest({ body: CreateAddressDto }),
  addressController.createAddress,
);

registry.registerPath({
  method: 'patch',
  path: '/addresses/{addressId}',
  tags: ['Addresses'],
  summary: 'Update a customer address',
  description:
    'Updates only the fields sent in the body. At least one field is required. Clearing isDefault on the only default returns 409.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    params: AddressIdParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: UpdateAddressDto } },
    },
  },
  responses: {
    200: {
      description: 'Address updated',
      content: { 'application/json': { schema: successResponse(AddressResponseDto) } },
    },
    400: {
      description: 'Invalid request',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Account is deactivated',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Address not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Cannot clear the only default address',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

addressRoutes.patch(
  '/:addressId',
  requireCustomerHeader,
  validateRequest({ params: AddressIdParamsDto, body: UpdateAddressDto }),
  addressController.updateAddress,
);

registry.registerPath({
  method: 'delete',
  path: '/addresses/{addressId}',
  tags: ['Addresses'],
  summary: 'Delete a customer address',
  description:
    'Soft-deletes the address. If it was the default, the newest remaining address becomes the default.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    params: AddressIdParamsDto,
  },
  responses: {
    200: {
      description: 'Address deleted',
      content: { 'application/json': { schema: successResponse(AddressResponseDto) } },
    },
    400: {
      description: 'Invalid address id',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Account is deactivated',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Address not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

addressRoutes.delete(
  '/:addressId',
  requireCustomerHeader,
  validateRequest({ params: AddressIdParamsDto }),
  addressController.deleteAddress,
);

registry.registerPath({
  method: 'put',
  path: '/addresses/{addressId}/default',
  tags: ['Addresses'],
  summary: 'Set the default customer address',
  description:
    'Makes this the only default address. Setting the current default again returns 200 with no write.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    params: AddressIdParamsDto,
  },
  responses: {
    200: {
      description: 'Default address set',
      content: { 'application/json': { schema: successResponse(AddressResponseDto) } },
    },
    400: {
      description: 'Invalid address id',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Account is deactivated',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Address not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

addressRoutes.put(
  '/:addressId/default',
  requireCustomerHeader,
  validateRequest({ params: AddressIdParamsDto }),
  addressController.setDefaultAddress,
);

export { addressRoutes };
