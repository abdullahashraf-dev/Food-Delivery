```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Auth as requireRestaurantAdminAuth
    participant Restaurants as Restaurant Service
    participant Menus as Menu Service
    participant Store as Menu Repository

    Client->>API: GET /restaurants/:restaurantId/menus<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else restaurantId is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: listMenus(restaurantId, userId)
        Restaurants->>Restaurants: confirm the caller owns the restaurant

        alt restaurant is missing
            Restaurants-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else caller does not own the restaurant
            Restaurants-->>API: 403 Forbidden
            API-->>Client: 403 Forbidden
        else caller owns the restaurant
            Restaurants->>Menus: listMenus(restaurantId)
            Menus->>Store: find menus by restaurant id
            Store-->>Menus: menus
            Menus-->>Restaurants: menus
            Restaurants-->>API: menus
            API-->>Client: 200 OK { menus }
        end
    end
```
