```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Browse as Customer Restaurant Service
    participant Restaurants as Restaurant Service
    participant Menus as Menu Service
    participant MenuItems as Menu Item Service
    participant Store as Menu Item Repository

    Client->>API: GET /restaurants/:restaurantId/menu/items/search?name&page&limit

    alt restaurantId, name, page, or limit is invalid
        API-->>Client: 400 Bad Request
    else query is valid
        API->>Browse: searchMenuItems(restaurantId, name, page, limit)
        Browse->>Restaurants: getActiveRestaurantById(restaurantId)

        alt restaurant is missing or inactive
            Restaurants-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else restaurant is active and has no enabled menu
            Browse->>Menus: getEnabledMenuByRestaurant(restaurantId)
            Menus-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else restaurant is active and a menu is enabled
            Browse->>Menus: getEnabledMenuByRestaurant(restaurantId)
            Browse->>MenuItems: searchAvailableItems(restaurantId, menuId, name, skip, take)
            MenuItems->>Store: searchAvailableItems(restaurantId, menuId, name, skip, take)
            Store-->>MenuItems: items and total
            MenuItems-->>API: page
            API-->>Client: 200 OK { items, page, limit, total }
        end
    end
```
