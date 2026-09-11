import { RestaurantStatus } from '../../enums';
import { Cart } from '../../models/cart/cart.entity';
import { Category } from '../../models/category.entity';
import { Customer } from '../../models/customer.entity';
import { Item } from '../../models/cart/item.entity';
import { Menu } from '../../models/menu.entity';
import { Restaurant } from '../../models/restaurant.entity';
import { Role } from '../../models/role.entity';
import { User } from '../../models/user.entity';
import { AppDataSource } from '../data-source';
import { logger } from '../../shared';

const PLACEHOLDER_IMAGE = 'https://picsum.photos/seed';

type SeedItem = {
  name: string;
  description: string;
  price: string;
  notes?: string;
  categoryTitles: string[];
};

type SeedRestaurant = {
  owner: {
    name: string;
    email: string;
    phone: string;
  };
  restaurant: {
    name: string;
    email: string;
    phone: string;
    logoUrl: string;
    bannerUrl: string;
    coordinates: [number, number];
  };
  categories: string[];
  items: SeedItem[];
};

const ROLES = [
  { name: 'admin', label: 'Admin' },
  { name: 'customer', label: 'Customer' },
  { name: 'restaurant', label: 'Restaurant' },
] as const;

const CUSTOMER = {
  name: 'Cart Customer',
  email: 'customer@food.local',
  phone: '+970599000001',
  role: 'customer',
};

const RESTAURANTS: SeedRestaurant[] = [
  {
    owner: {
      name: 'Lina Haddad',
      email: 'smash.owner@food.local',
      phone: '+970599000010',
    },
    restaurant: {
      name: 'Smash Burger',
      email: 'smash@food.local',
      phone: '+97022900010',
      logoUrl: `${PLACEHOLDER_IMAGE}/smash-logo/200`,
      bannerUrl: `${PLACEHOLDER_IMAGE}/smash-banner/800/300`,
      coordinates: [35.2044, 31.9073],
    },
    categories: ['Burgers', 'Sides', 'Drinks'],
    items: [
      {
        name: 'Classic Smash',
        description: 'Single smash patty, pickles, onion, and house sauce.',
        price: '28.00',
        categoryTitles: ['Burgers'],
      },
      {
        name: 'Cheese Smash',
        description: 'Double American cheese on a smash patty.',
        price: '32.00',
        categoryTitles: ['Burgers'],
      },
      {
        name: 'Double Smash',
        description: 'Two smash patties, cheese, lettuce, and special sauce.',
        price: '42.00',
        notes: 'Comes with extra napkins.',
        categoryTitles: ['Burgers'],
      },
      {
        name: 'Loaded Fries',
        description: 'Crispy fries with cheese sauce and jalapeños.',
        price: '16.00',
        categoryTitles: ['Sides'],
      },
      {
        name: 'Onion Rings',
        description: 'Beer-battered onion rings with dip.',
        price: '14.00',
        categoryTitles: ['Sides'],
      },
      {
        name: 'Cola',
        description: 'Chilled 330ml can.',
        price: '6.00',
        categoryTitles: ['Drinks'],
      },
      {
        name: 'Lemonade',
        description: 'Fresh lemon, mint, and soda.',
        price: '8.00',
        categoryTitles: ['Drinks'],
      },
    ],
  },
  {
    owner: {
      name: 'Omar Nasser',
      email: 'napoli.owner@food.local',
      phone: '+970599000020',
    },
    restaurant: {
      name: 'Napoli Pizza',
      email: 'napoli@food.local',
      phone: '+97022900020',
      logoUrl: `${PLACEHOLDER_IMAGE}/napoli-logo/200`,
      bannerUrl: `${PLACEHOLDER_IMAGE}/napoli-banner/800/300`,
      coordinates: [35.2137, 31.8996],
    },
    categories: ['Pizza', 'Sides', 'Drinks'],
    items: [
      {
        name: 'Margherita',
        description: 'San Marzano tomato, mozzarella, basil.',
        price: '38.00',
        categoryTitles: ['Pizza'],
      },
      {
        name: 'Pepperoni',
        description: 'Mozzarella and crispy pepperoni.',
        price: '45.00',
        categoryTitles: ['Pizza'],
      },
      {
        name: 'Veggie',
        description: 'Mushrooms, peppers, olives, and onion.',
        price: '42.00',
        categoryTitles: ['Pizza'],
      },
      {
        name: 'Garlic Bread',
        description: 'Wood-fired bread with garlic butter.',
        price: '12.00',
        categoryTitles: ['Sides'],
      },
      {
        name: 'Sparkling Water',
        description: '500ml bottle.',
        price: '5.00',
        categoryTitles: ['Drinks'],
      },
    ],
  },
];

async function upsertRole(name: string, label: string): Promise<Role> {
  const roles = AppDataSource.getRepository(Role);
  const existing = await roles.findOneBy({ name });

  if (existing) {
    return existing;
  }

  return roles.save(
    roles.create({
      name,
      label,
    }),
  );
}

async function upsertUser(input: {
  name: string;
  email: string;
  phone: string;
  role: string;
}): Promise<User> {
  const users = AppDataSource.getRepository(User);
  const existing = await users.findOneBy({ email: input.email });

  if (existing) {
    return existing;
  }

  return users.save(
    users.create({
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      password: 'password',
      isActive: true,
    }),
  );
}

async function ensureCustomer(user: User): Promise<void> {
  const customers = AppDataSource.getRepository(Customer);
  const existing = await customers.findOneBy({ userId: user.userId });

  if (existing) {
    return;
  }

  await customers.save(customers.create({ userId: user.userId }));
}

async function ensureCustomerCart(user: User): Promise<void> {
  const carts = AppDataSource.getRepository(Cart);
  const existing = await carts.findOneBy({ userId: user.userId });

  if (existing) {
    return;
  }

  await AppDataSource.createQueryBuilder()
    .insert()
    .into('cart')
    .values({ user_id: user.userId })
    .execute();
}

async function seedRestaurant(seed: SeedRestaurant): Promise<void> {
  const restaurants = AppDataSource.getRepository(Restaurant);
  const menus = AppDataSource.getRepository(Menu);
  const categories = AppDataSource.getRepository(Category);
  const items = AppDataSource.getRepository(Item);

  const owner = await upsertUser({
    ...seed.owner,
    role: 'restaurant',
  });

  let restaurant = await restaurants.findOne({
    where: { name: seed.restaurant.name },
    relations: { menu: { categories: true }, items: { categories: true } },
  });

  if (!restaurant) {
    restaurant = await restaurants.save(
      restaurants.create({
        userId: owner.userId,
        name: seed.restaurant.name,
        email: seed.restaurant.email,
        phone: seed.restaurant.phone,
        logoUrl: seed.restaurant.logoUrl,
        bannerUrl: seed.restaurant.bannerUrl,
        geoLocation: {
          type: 'Point',
          coordinates: seed.restaurant.coordinates,
        },
        status: RestaurantStatus.OPEN,
        isActive: true,
        averageRating: '4.60',
        approvedAt: new Date(),
      }),
    );
  }

  let menu = await menus.findOne({
    where: { restaurantId: restaurant.restaurantId },
  });

  if (!menu) {
    menu = await menus.save(
      menus.create({
        restaurantId: restaurant.restaurantId,
        isActive: true,
      }),
    );
  }

  const categoryByTitle = new Map<string, Category>();

  for (const title of seed.categories) {
    let category = await categories.findOneBy({
      menuId: menu.menuId,
      title,
    });

    if (!category) {
      category = await categories.save(
        categories.create({
          menuId: menu.menuId,
          title,
          isActive: true,
        }),
      );
    }

    categoryByTitle.set(title, category);
  }

  for (const itemSeed of seed.items) {
    let item = await items.findOne({
      where: {
        restaurantId: restaurant.restaurantId,
        name: itemSeed.name,
      },
      relations: { categories: true },
    });

    const linkedCategories = itemSeed.categoryTitles.map((title) => {
      const category = categoryByTitle.get(title);

      if (!category) {
        throw new Error(
          `Category "${title}" was not seeded for ${seed.restaurant.name}`,
        );
      }

      return category;
    });

    if (!item) {
      item = items.create({
        restaurantId: restaurant.restaurantId,
        name: itemSeed.name,
        description: itemSeed.description,
        price: itemSeed.price,
        notes: itemSeed.notes ?? null,
        imagePath: `${PLACEHOLDER_IMAGE}/${encodeURIComponent(itemSeed.name)}/400`,
        isAvailable: true,
        categories: linkedCategories,
      });
    } else {
      item.categories = linkedCategories;
    }

    await items.save(item);
  }
}

export async function seedRestaurantCatalog(): Promise<void> {
  for (const role of ROLES) {
    await upsertRole(role.name, role.label);
  }

  const customerUser = await upsertUser(CUSTOMER);
  await ensureCustomer(customerUser);
  await ensureCustomerCart(customerUser);

  for (const restaurant of RESTAURANTS) {
    await seedRestaurant(restaurant);
  }

  logger.info(
    'Seeded roles, customer@food.local (empty cart), Smash Burger, and Napoli Pizza with menu items',
  );
}
