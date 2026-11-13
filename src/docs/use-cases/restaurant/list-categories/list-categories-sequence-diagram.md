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

    Client->>API: GET /restaurants/:restaurantId/menus/:menuId/categories<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else restaurantId or menuId is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: getMenuCategories(restaurantId, menuId, userId)
        Restaurants->>RestaurantStore: getRestaurantMenu(restaurantId, menuId, userId)

        alt menu is missing, or the caller does not own its restaurant
            Restaurants-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else menu belongs to this caller
            Restaurants->>Categories: getMenuCategories(menuId)
            Categories->>Store: load categories for this menu, oldest first
            Store-->>Categories: categories, including inactive
            Categories-->>API: categories
            API-->>Client: 200 OK { categories }
        end
    end
```
