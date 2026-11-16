```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Browse as Customer Restaurant Service
    participant Restaurants as Restaurant Service
    participant Menus as Menu Service
    participant Store as Menu Repository

    Client->>API: GET /restaurants/:restaurantId/menu

    alt restaurantId is invalid
        API-->>Client: 400 Bad Request
    else restaurant id is valid
        API->>Browse: getEnabledMenu(restaurantId)
        Browse->>Restaurants: getActiveRestaurantById(restaurantId)

        alt restaurant is missing or inactive
            Restaurants-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else restaurant is active and has no enabled menu
            Browse->>Menus: getEnabledMenu(restaurantId)
            Menus->>Store: getEnabledMenuWithAvailableItems(restaurantId)
            Store-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else restaurant is active and a menu is enabled
            Browse->>Menus: getEnabledMenu(restaurantId)
            Menus->>Store: getEnabledMenuWithAvailableItems(restaurantId)
            Store-->>Menus: menu with active categories and available items
            Menus-->>API: menu
            API-->>Client: 200 OK { menu grouped by category }
        end
    end
```
