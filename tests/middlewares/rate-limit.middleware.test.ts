import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { RoleName } from '../../src/enums';
import { readClientIp } from '../../src/middlewares/client-ip';
import {
  authAccountRateLimitKey,
  generalRateLimitKey,
} from '../../src/middlewares/rate-limit-key';
import {
  createAuthAccountRateLimiter,
  createGeneralRateLimiter,
} from '../../src/middlewares/rate-limit.middleware';
import { hashRefreshToken, signAccessToken } from '../../src/shared/jwt';

const HOME_IP = '203.0.113.10';
const MOBILE_IP = '203.0.113.20';
const PHONE = '+970599000001';
const OTHER_PHONE = '+970599000002';

describe('client address', () => {
  it('a_direct_connection_uses_the_socket_address', () => {
    const req = credentialRequest({ ip: HOME_IP });

    const address = readClientIp(req, false);

    assert.equal(address, HOME_IP);
  });

  it('a_cloudflare_header_is_ignored_when_no_proxy_is_trusted', () => {
    const req = credentialRequest({ ip: HOME_IP, cloudflareIp: '198.51.100.8' });

    const address = readClientIp(req, false);

    assert.equal(address, HOME_IP);
  });

  it('a_trusted_proxy_uses_the_cloudflare_visitor_address', () => {
    const req = credentialRequest({ ip: '10.0.0.1', cloudflareIp: '198.51.100.8' });

    const address = readClientIp(req, 1);

    assert.equal(address, '198.51.100.8');
  });

  it('a_trusted_proxy_ignores_a_cloudflare_header_that_is_not_an_address', () => {
    const req = credentialRequest({ ip: HOME_IP, cloudflareIp: '198.51.100.8, 203.0.113.1' });

    const address = readClientIp(req, 1);

    assert.equal(address, HOME_IP);
  });
});

describe('who shares a general budget', () => {
  it('a_signed_in_caller_is_limited_as_that_user', () => {
    const token = signAccessToken({ userId: 9, role: RoleName.CUSTOMER });
    const req = credentialRequest({ authorization: `Bearer ${token}` });

    const key = generalRateLimitKey(req);

    assert.equal(key, 'user:9');
  });

  it('a_caller_without_a_valid_access_token_is_limited_by_network', () => {
    const req = credentialRequest({ authorization: 'Bearer not-a-token' });

    const key = generalRateLimitKey(req);

    assert.equal(key, `ip:${HOME_IP}`);
  });
});

describe('who shares a credential budget', () => {
  it('a_login_is_limited_by_phone_and_network', () => {
    const req = credentialRequest({ body: { phoneNumber: PHONE } });

    const key = authAccountRateLimitKey(req);

    assert.equal(key, `phone:${PHONE}|ip:${HOME_IP}`);
  });

  it('a_restaurant_registration_is_limited_by_the_owner_phone_and_network', () => {
    const req = credentialRequest({ body: { owner: { phoneNumber: OTHER_PHONE } } });

    const key = authAccountRateLimitKey(req);

    assert.equal(key, `phone:${OTHER_PHONE}|ip:${HOME_IP}`);
  });

  it('a_phone_verification_is_limited_by_customer_and_network', () => {
    const req = credentialRequest({ body: { customerId: 4, otp: '123456' } });

    const key = authAccountRateLimitKey(req);

    assert.equal(key, `customer:4|ip:${HOME_IP}`);
  });

  it('a_refresh_is_limited_by_the_refresh_token_and_network', () => {
    const refreshToken = 'plain-refresh-token';
    const req = credentialRequest({ body: { refreshToken } });

    const key = authAccountRateLimitKey(req);

    assert.equal(key, `refresh:${hashRefreshToken(refreshToken)}|ip:${HOME_IP}`);
    assert.equal(key?.includes(refreshToken), false);
  });

  it('a_credential_request_without_an_account_has_no_account_bucket', () => {
    const req = credentialRequest({ body: {} });

    const key = authAccountRateLimitKey(req);

    assert.equal(key, undefined);
  });
});

describe('blocking repeated calls', () => {
  it('a_caller_who_passes_the_limit_receives_too_many_requests', async () => {
    const limiter = createGeneralRateLimiter({ enabled: true, max: 1, windowMs: 60_000 });
    await deliver(limiter, credentialRequest());

    const result = await deliver(limiter, credentialRequest());

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 429);
    assert.deepEqual(result.body, { success: false, message: 'Too many requests' });
    assert.match(String(result.headers.get('retry-after')), /^\d+$/);
    assert.equal(result.headers.get('ratelimit-limit'), '1');
  });

  it('two_signed_in_users_on_one_network_each_keep_their_own_budget', async () => {
    const limiter = createGeneralRateLimiter({ enabled: true, max: 1, windowMs: 60_000 });
    const firstUser = credentialRequest({
      authorization: `Bearer ${signAccessToken({ userId: 9, role: RoleName.CUSTOMER })}`,
    });
    const secondUser = credentialRequest({
      authorization: `Bearer ${signAccessToken({ userId: 10, role: RoleName.CUSTOMER })}`,
    });

    const first = await deliver(limiter, firstUser);
    const second = await deliver(limiter, secondUser);

    assert.equal(first.nextCalled, true);
    assert.equal(second.nextCalled, true);
  });

  it('two_phones_on_one_network_each_keep_their_own_login_budget', async () => {
    const limiter = createAuthAccountRateLimiter({ enabled: true, max: 1, windowMs: 60_000 });

    const first = await deliver(limiter, credentialRequest({ body: { phoneNumber: PHONE } }));
    const second = await deliver(limiter, credentialRequest({ body: { phoneNumber: OTHER_PHONE } }));

    assert.equal(first.nextCalled, true);
    assert.equal(second.nextCalled, true);
  });

  it('the_same_phone_on_two_networks_keeps_a_budget_on_each_network', async () => {
    const limiter = createAuthAccountRateLimiter({ enabled: true, max: 1, windowMs: 60_000 });

    const home = await deliver(limiter, credentialRequest({ ip: HOME_IP, body: { phoneNumber: PHONE } }));
    const mobile = await deliver(
      limiter,
      credentialRequest({ ip: MOBILE_IP, body: { phoneNumber: PHONE } }),
    );

    assert.equal(home.nextCalled, true);
    assert.equal(mobile.nextCalled, true);
  });

  it('the_same_phone_on_one_network_shares_one_login_budget', async () => {
    const limiter = createAuthAccountRateLimiter({ enabled: true, max: 1, windowMs: 60_000 });
    await deliver(limiter, credentialRequest({ body: { phoneNumber: PHONE } }));

    const result = await deliver(limiter, credentialRequest({ body: { phoneNumber: PHONE } }));

    assert.equal(result.statusCode, 429);
    assert.deepEqual(result.body, { success: false, message: 'Too many requests' });
  });
});

type CredentialRequest = {
  ip?: string;
  authorization?: string;
  body?: unknown;
  cloudflareIp?: string;
};

function credentialRequest(parts: CredentialRequest = {}): Request {
  const headers: Record<string, string> = {};

  if (parts.authorization) {
    headers.authorization = parts.authorization;
  }

  if (parts.cloudflareIp) {
    headers['cf-connecting-ip'] = parts.cloudflareIp;
  }

  const ip = parts.ip ?? HOME_IP;

  return {
    ip,
    headers,
    socket: { remoteAddress: ip },
    header(name: string) {
      return headers[name.toLowerCase()];
    },
    body: parts.body,
    path: '/customers/login',
    originalUrl: '/api/v1/customers/login',
  } as Request;
}

type Delivery = {
  nextCalled: boolean;
  statusCode?: number;
  body?: unknown;
  headers: Map<string, string | number | readonly string[]>;
};

async function deliver(limiter: RequestHandler, req: Request): Promise<Delivery> {
  const headers = new Map<string, string | number | readonly string[]>();
  const delivery: Delivery = { nextCalled: false, headers };
  const res = {
    headersSent: false,
    status(code: number) {
      delivery.statusCode = code;
      return res;
    },
    send(body: unknown) {
      delivery.body = body;
      res.headersSent = true;
      return res;
    },
    setHeader(name: string, value: string | number | readonly string[]) {
      headers.set(name.toLowerCase(), value);
      return res;
    },
    getHeader(name: string) {
      return headers.get(name.toLowerCase());
    },
  };

  await limiter(req, res as unknown as Response, (() => {
    delivery.nextCalled = true;
  }) as NextFunction);

  return delivery;
}
