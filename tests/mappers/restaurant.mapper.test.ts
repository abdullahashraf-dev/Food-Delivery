import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toMenuResponse, toRestaurantResponse } from '../../src/mappers/restaurant.mapper';
import { RestaurantStatus } from '../../src/enums';
import { Restaurant } from '../../src/models';
import { CreateMenuResult } from '../../src/types/menu';

const restaurant = (overrides: Partial<Restaurant> = {}): Restaurant =>
  ({
    restaurantId: 7,
    name: 'Falafel King',
    email: 'hello@falafel.local',
    phone: '+970599111112',
    logoUrl: 'https://cdn.example.com/logo.png',
    bannerUrl: 'https://cdn.example.com/banner.png',
    geoLocation: { type: 'Point', coordinates: [35.2347, 31.9539] },
    status: RestaurantStatus.CLOSED,
    isActive: true,
    averageRating: '4.60',
    createdAt: new Date('2026-10-27T10:00:00.000Z'),
    ...overrides,
  }) as Restaurant;

describe('toRestaurantResponse', () => {
  it('maps every field and converts createdAt to an ISO string', () => {
    assert.deepEqual(toRestaurantResponse(restaurant()), {
      restaurantId: 7,
      name: 'Falafel King',
      email: 'hello@falafel.local',
      phone: '+970599111112',
      logoUrl: 'https://cdn.example.com/logo.png',
      bannerUrl: 'https://cdn.example.com/banner.png',
      latitude: 31.9539,
      longitude: 35.2347,
      status: 'closed',
      isActive: true,
      averageRating: '4.60',
      createdAt: '2026-10-27T10:00:00.000Z',
    });
  });

  it('keeps null email, phone, and averageRating as null', () => {
    const response = toRestaurantResponse(
      restaurant({ email: null, phone: null, averageRating: null }),
    );

    assert.equal(response.email, null);
    assert.equal(response.phone, null);
    assert.equal(response.averageRating, null);
    assert.equal(response.createdAt, '2026-10-27T10:00:00.000Z');
  });
});

describe('toMenuResponse', () => {
  it('maps the menu fields and converts createdAt to an ISO string', () => {
    const menu: CreateMenuResult = {
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T11:30:00.000Z'),
    };

    assert.deepEqual(toMenuResponse(menu), {
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: '2026-10-27T11:30:00.000Z',
    });
  });
});
