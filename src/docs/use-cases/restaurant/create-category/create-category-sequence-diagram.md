```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Auth as requireRestaurantAdminAuth
    participant Restaurants as Restaurant Service
    participant RestaurantStore as Restaurant Repository
    participant Categories as Category Service
    participant Store as Category Repository

    Client->>API: POST /restaurants/:restaurantId/menus/:menuId/categories<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else restaurantId, menuId, or title is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: createMenuCategory(restaurantId, menuId, userId, title)
        Restaurants->>RestaurantStore: getRestaurantMenu(restaurantId, menuId, userId)

        alt menu is missing, or the caller does not own its restaurant
            Restaurants-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else title already exists on this menu
            Restaurants->>Categories: createCategory(menuId, title)
            Categories->>Store: find the title on this menu
            Store-->>Categories: existing category
            Categories-->>API: 409 Category title taken
            API-->>Client: 409 Conflict
        else title is new
            Categories->>Store: insert an active category
            Store-->>Categories: category
            Categories-->>API: category
            API-->>Client: 201 Created { category, isActive true }
        end
    end
```
