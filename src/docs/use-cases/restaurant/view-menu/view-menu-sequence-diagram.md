```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Auth as requireRestaurantAdminAuth
    participant Restaurants as Restaurant Service
    participant Menus as Menu Service
    participant Store as Menu Repository

    Client->>API: GET /restaurants/:restaurantId/menus/:menuId<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else restaurantId or menuId is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: getOwnedRestaurantMenu(restaurantId, menuId, userId)
        Restaurants->>Restaurants: confirm the caller owns the restaurant

        alt restaurant is missing
            Restaurants-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else caller does not own the restaurant
            Restaurants-->>API: 403 Forbidden
            API-->>Client: 403 Forbidden
        else menu is missing or belongs to another restaurant
            Restaurants->>Menus: getRestaurantMenuDetail(restaurantId, menuId)
            Menus-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else menu belongs to this restaurant
            Menus->>Store: load the menu with categories and items
            Store-->>Menus: menu
            Menus-->>API: menu
            API-->>Client: 200 OK { menu grouped by category }
        end
    end
```
