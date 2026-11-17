```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Menu Item Controller
    participant Auth as requireRestaurantAdminAuth
    participant RestaurantItems as Restaurant Menu Item Service
    participant Restaurants as Restaurant Service
    participant MenuItems as Menu Item Service
    participant Store as Menu Item Repository

    Client->>API: DELETE /restaurants/:restaurantId/menus/:menuId/items/:itemId<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else an id is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>RestaurantItems: removeOwnedMenuItem(restaurantId, menuId, itemId, userId)
        RestaurantItems->>Restaurants: getRestaurantMenu(restaurantId, menuId, userId)

        alt menu is missing, or the caller does not own its restaurant
            Restaurants-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else the item is not on this menu
            RestaurantItems->>MenuItems: removeMenuItem(restaurantId, menuId, itemId)
            MenuItems->>Store: getMenuItem(restaurantId, menuId, itemId)
            Store-->>API: 404 Item not found
            API-->>Client: 404 Item not found
        else the item is on this menu
            RestaurantItems->>MenuItems: removeMenuItem(restaurantId, menuId, itemId)
            MenuItems->>Store: softDeleteMenuItem(itemId)
            API-->>Client: 200 Item removed
        end
    end
```
