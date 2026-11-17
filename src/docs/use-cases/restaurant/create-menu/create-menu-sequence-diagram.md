```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Auth as requireRestaurantAdminAuth
    participant Restaurants as Restaurant Service
    participant Menus as Menu Service
    participant Store as Menu Repository

    Client->>API: POST /restaurants/:restaurantId/menu<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else restaurantId is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: createMenu(restaurantId, userId)
        Restaurants->>Restaurants: confirm the caller owns the restaurant

        alt restaurant is missing
            Restaurants-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else caller does not own the restaurant
            Restaurants-->>API: 403 Forbidden
            API-->>Client: 403 Forbidden
        else caller owns the restaurant
            Restaurants->>Menus: createMenu(restaurantId)
            Menus->>Store: insert inactive menu
            Store-->>Menus: menu
            Menus-->>Restaurants: menu
            Restaurants-->>API: menu
            API-->>Client: 201 Created { menuId, restaurantId, isActive false }
        end
    end
```
