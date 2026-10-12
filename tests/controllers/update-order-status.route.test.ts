import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { OrderStatus, PaymentStatus } from '../../src/enums';
import { AppError, ORDER_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';
import { OrderDetailsParamsDto } from '../../src/dtos/order/order-details-params.dto';
import { UpdateOrderStatusDto } from '../../src/dtos/order/update-order-status.dto';
import { errorHandlerMiddleware } from '../../src/middlewares/error-handler.middleware';
import { requireOrderStatusActor } from '../../src/middlewares/require-order-status-actor.middleware';
import { validateRequest } from '../../src/middlewares/validate-request.middleware';

const updateOrderStatus = mock.fn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    orderService: { updateOrderStatus },
  },
});

let orderController: { updateOrderStatus: RequestHandler };

before(async () => {
  ({ orderController } = await import('../../src/controllers/order.controller.ts'));
});

type Reply = { statusCode: number; body: { message?: string } };

type Input = {
  headers?: Record<string, string | undefined>;
  params?: Record<string, string>;
  body?: unknown;
};

// Mirrors the real route chain in src/routes/order.routes.ts plus the global
// error handler that createApp() mounts last.
const dispatch = (input: Input): Promise<Reply> =>
  new Promise((resolve, reject) => {
    const chain: RequestHandler[] = [
      requireOrderStatusActor,
      validateRequest({ params: OrderDetailsParamsDto, body: UpdateOrderStatusDto }),
      orderController.updateOrderStatus,
    ];

    const req = {
      header: (name: string) => input.headers?.[name],
      params: input.params ?? {},
      body: input.body ?? {},
    } as unknown as Request;

    let settled = false;
    const res = {
      statusCode: 200,
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      json(body: Reply['body']) {
        settled = true;
        resolve({ statusCode: this.statusCode, body });
        return this;
      },
    };

    let index = 0;
    const next = (error?: unknown) => {
      if (error) {
        errorHandlerMiddleware(
          error,
          req,
          res as unknown as Response,
          (() => {}) as NextFunction,
        );
        return;
      }

      const handler = chain[index];
      index += 1;

      if (!handler) {
        if (!settled) {
          reject(new Error('Route finished without a response'));
        }
        return;
      }

      handler(req, res as unknown as Response, next);
    };

    next();
  });

const validHeaders = { 'x-restaurant-id': '7' };

const order = () => ({
  orderId: 5,
  restaurantId: 7,
  status: OrderStatus.PREPARING,
  paymentStatus: PaymentStatus.PENDING,
  serviceFees: '0.00',
  totalAmount: '28.00',
  placedAt: new Date('2026-01-01T00:00:00.000Z'),
  deliveryAddressSnapshot: {
    addressId: 3,
    label: 'Home',
    city: 'Ramallah',
    area: 'Al-Masyoun',
    street: 'Main Street',
    building: '12',
    floor: '3',
  },
  orderItems: [],
});

describe('PATCH /orders/:orderId/status route (no 5xx on bad input)', () => {
  beforeEach(() => {
    updateOrderStatus.mock.resetCalls();
  });

  it('returns 200 and forwards the parsed actor, order, and status', async () => {
    updateOrderStatus.mock.mockImplementation(async () => order());

    const reply = await dispatch({
      headers: validHeaders,
      params: { orderId: '5' },
      body: { status: OrderStatus.PREPARING },
    });

    assert.equal(reply.statusCode, 200);
    assert.deepEqual(updateOrderStatus.mock.calls[0].arguments, [7, 5, OrderStatus.PREPARING]);
  });

  it('returns 401 when the restaurant header is missing', async () => {
    const reply = await dispatch({ params: { orderId: '5' }, body: { status: 'preparing' } });

    assert.equal(reply.statusCode, 401);
    assert.equal(reply.body.message, ORDER_ERRORS.STATUS_MISSING_ACTOR);
  });

  it('returns 401 for a malformed restaurant header', async () => {
    const reply = await dispatch({
      headers: { 'x-restaurant-id': 'abc' },
      params: { orderId: '5' },
      body: { status: 'preparing' },
    });

    assert.equal(reply.statusCode, 401);
  });

  it('returns 403 for a customer actor', async () => {
    const reply = await dispatch({
      headers: { 'x-customer-id': '4' },
      params: { orderId: '5' },
      body: { status: 'preparing' },
    });

    assert.equal(reply.statusCode, 403);
  });

  it('returns 400 for an invalid order id', async () => {
    const reply = await dispatch({
      headers: validHeaders,
      params: { orderId: '0' },
      body: { status: 'preparing' },
    });

    assert.equal(reply.statusCode, 400);
    assert.equal(updateOrderStatus.mock.calls.length, 0);
  });

  it('returns 400 for a status outside the allowed set', async () => {
    const reply = await dispatch({
      headers: validHeaders,
      params: { orderId: '5' },
      body: { status: 'canceled' },
    });

    assert.equal(reply.statusCode, 400);
    assert.equal(updateOrderStatus.mock.calls.length, 0);
  });

  it('returns 404 when the order is not found for the restaurant', async () => {
    updateOrderStatus.mock.mockImplementation(async () => {
      throw AppError.notFound(ORDER_ERRORS.NOT_FOUND);
    });

    const reply = await dispatch({
      headers: validHeaders,
      params: { orderId: '5' },
      body: { status: 'preparing' },
    });

    assert.equal(reply.statusCode, 404);
  });

  it('returns 409 for an invalid transition and never 500', async () => {
    updateOrderStatus.mock.mockImplementation(async () => {
      throw AppError.conflict(ORDER_ERRORS.INVALID_STATUS_TRANSITION);
    });

    const reply = await dispatch({
      headers: validHeaders,
      params: { orderId: '5' },
      body: { status: 'preparing' },
    });

    assert.equal(reply.statusCode, 409);
  });

  it('returns 404 when the restaurant no longer exists', async () => {
    updateOrderStatus.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    const reply = await dispatch({
      headers: validHeaders,
      params: { orderId: '5' },
      body: { status: 'preparing' },
    });

    assert.equal(reply.statusCode, 404);
  });

  it('never returns 5xx across a matrix of malformed requests', async () => {    const headers = [
      {},
      { 'x-customer-id': '4' },
      { 'x-restaurant-id': '' },
      { 'x-restaurant-id': 'abc' },
      { 'x-restaurant-id': '-1' },
      { 'x-restaurant-id': '7.5' },
      { 'x-restaurant-id': '999999999999999999999' },
    ];
    const params = [{}, { orderId: '0' }, { orderId: 'abc' }, { orderId: '1.5' }];
    const bodies = [
      {},
      { status: 'pending' },
      { status: 'delivered' },
      { status: '' },
      { status: 123 },
      { status: null },
    ];

    updateOrderStatus.mock.mockImplementation(async () => order());

    for (const header of headers) {
      for (const param of params) {
        for (const body of bodies) {
          const reply = await dispatch({ headers: header, params: param, body });
          assert.ok(
            reply.statusCode >= 400 && reply.statusCode < 500,
             `expected 4xx, got ${reply.statusCode} for ${JSON.stringify({ header, param, body })}`,
          );
        }
      }
    }
  });
});

describe('update-order-status error handler boundary', () => {
  const run = (err: unknown): Reply => {
    const res = {
      statusCode: 200,
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      json(body: Reply['body']) {
        this.body = body;
        return this;
      },
      body: undefined as unknown as Reply['body'],
    };

    errorHandlerMiddleware(
      err,
      {} as Request,
      res as unknown as Response,
      (() => {}) as NextFunction,
    );

    return { statusCode: res.statusCode, body: res.body };
  };

  it('maps a malformed-JSON body error to 400, not 500', () => {
    const parseError = Object.assign(new SyntaxError('Unexpected token } in JSON'), {
      status: 400,
      type: 'entity.parse.failed',
      expose: true,
    });

    assert.equal(run(parseError).statusCode, 400);
  });
});

