import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { MenuService } from '../../src/services/menu.service';
import { mockFn } from '../helpers/mock-fn';

const insertMenu = mockFn();

mock.module('../../src/repositories/menu.repository.ts', {
  namedExports: {
    menuRepository: {
      insertMenu,
    },
  },
});

let service: MenuService;

before(async () => {
  ({ menuService: service } = await import('../../src/services/menu.service.ts'));
});

beforeEach(() => {
  insertMenu.mock.resetCalls();
});

describe('MenuService createMenu', () => {
  it('creates an inactive menu even when the restaurant already has one', async () => {
    insertMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));
    const sut = service;

    const result = await sut.createMenu(7);

    assert.deepEqual(insertMenu.mock.calls[0].arguments[0], {
      restaurantId: 7,
      isActive: false,
    });
    assert.equal(result.menuId, 4);
    assert.equal(result.restaurantId, 7);
    assert.equal(result.isActive, false);
    assert.ok(result.createdAt instanceof Date);
  });
});
