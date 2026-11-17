import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RegisterRestaurantDto } from '../../src/dtos/restaurant/register-restaurant.dto';
import { AUTH_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';

const issueMessages = (error: { issues: { message: string }[] }): string[] =>
  error.issues.map((issue) => issue.message);

const validPayload = () => ({
  owner: {
    fullName: 'Sara Owner',
    phoneNumber: '+970599111111',
    password: 'password',
    email: 'owner@restaurant.local',
  },
  restaurant: {
    name: 'Falafel King',
    logoUrl: 'https://cdn.example.com/logo.png',
    bannerUrl: 'https://cdn.example.com/banner.png',
    latitude: 31.9539,
    longitude: 35.2347,
  },
});

describe('RegisterRestaurantDto', () => {
  it('accepts a valid payload with optional restaurant email and phone omitted', () => {
    const parsed = RegisterRestaurantDto.parse(validPayload());

    assert.equal(parsed.restaurant.email, undefined);
    assert.equal(parsed.restaurant.phone, undefined);
  });

  it('trims the owner full name and the restaurant name', () => {
    const parsed = RegisterRestaurantDto.parse({
      ...validPayload(),
      owner: { ...validPayload().owner, fullName: '  Sara Owner  ' },
      restaurant: { ...validPayload().restaurant, name: '  Falafel King  ' },
    });

    assert.equal(parsed.owner.fullName, 'Sara Owner');
    assert.equal(parsed.restaurant.name, 'Falafel King');
  });

  it('rejects a short password, an invalid owner email, and a blank name', () => {
    const password = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      owner: { ...validPayload().owner, password: 'short' },
    });
    const email = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      owner: { ...validPayload().owner, email: 'not-an-email' },
    });
    const name = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      restaurant: { ...validPayload().restaurant, name: '   ' },
    });

    assert.equal(password.success, false);
    assert.equal(email.success, false);
    assert.equal(name.success, false);

    if (!password.success && !email.success && !name.success) {
      assert.ok(issueMessages(password.error).includes(AUTH_ERRORS.INVALID_PASSWORD));
      assert.ok(issueMessages(email.error).includes(AUTH_ERRORS.INVALID_EMAIL));
      assert.ok(issueMessages(name.error).includes(RESTAURANT_ERRORS.INVALID_NAME));
    }
  });

  it('rejects an invalid restaurant email', () => {
    const result = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      restaurant: { ...validPayload().restaurant, email: 'not-an-email' },
    });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(issueMessages(result.error).includes(AUTH_ERRORS.INVALID_EMAIL));
    }
  });

  it('rejects out-of-range coordinates', () => {
    const latitude = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      restaurant: { ...validPayload().restaurant, latitude: 91 },
    });
    const longitude = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      restaurant: { ...validPayload().restaurant, longitude: 181 },
    });

    assert.equal(latitude.success, false);
    assert.equal(longitude.success, false);

    if (!latitude.success && !longitude.success) {
      assert.ok(issueMessages(latitude.error).includes(RESTAURANT_ERRORS.INVALID_COORDINATES));
      assert.ok(issueMessages(longitude.error).includes(RESTAURANT_ERRORS.INVALID_COORDINATES));
    }
  });

  it('rejects non-url logo and banner values', () => {
    const logoUrl = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      restaurant: { ...validPayload().restaurant, logoUrl: 'not-a-url' },
    });
    const bannerUrl = RegisterRestaurantDto.safeParse({
      ...validPayload(),
      restaurant: { ...validPayload().restaurant, bannerUrl: 'not-a-url' },
    });

    assert.equal(logoUrl.success, false);
    assert.equal(bannerUrl.success, false);

    if (!logoUrl.success && !bannerUrl.success) {
      assert.ok(issueMessages(logoUrl.error).includes(RESTAURANT_ERRORS.INVALID_LOGO_URL));
      assert.ok(issueMessages(bannerUrl.error).includes(RESTAURANT_ERRORS.INVALID_BANNER_URL));
    }
  });

  it('rejects a missing owner or restaurant section', () => {
    const missingOwner = RegisterRestaurantDto.safeParse({
      restaurant: validPayload().restaurant,
    });
    const missingRestaurant = RegisterRestaurantDto.safeParse({
      owner: validPayload().owner,
    });

    assert.equal(missingOwner.success, false);
    assert.equal(missingRestaurant.success, false);
  });

  it('rejects a missing owner phone number', () => {
    const payload = validPayload();
    const { phoneNumber: _phoneNumber, ...ownerWithoutPhone } = payload.owner;

    const result = RegisterRestaurantDto.safeParse({ ...payload, owner: ownerWithoutPhone });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(issueMessages(result.error).includes(AUTH_ERRORS.INVALID_PHONE_NUMBER));
    }
  });
});
