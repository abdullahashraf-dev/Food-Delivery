```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Auth as requireRestaurantAdminAuth
    participant Restaurants as Restaurant Service
    participant RestaurantStore as Restaurant Repository
    participant MenuItems as Menu Item Service
    participant Categories as Category Service
    participant Store as Menu Item Repository

    Client->>API: POST /restaurants/:restaurantId/menus/:menuId/items<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else the item or a category id is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: addMenuItem(restaurantId, menuId, userId, item)
        Restaurants->>RestaurantStore: getRestaurantMenu(restaurantId, menuId, userId)

        alt menu is missing, or the caller does not own its restaurant
            Restaurants-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else a category is not on this menu
            Restaurants->>MenuItems: addMenuItem(restaurantId, menuId, item)
            MenuItems->>Categories: getCategoriesOnMenu(menuId, categoryIds)
            Categories-->>API: 404 Category not found
            API-->>Client: 404 Category not found
        else every category is on this menu
            MenuItems->>Store: insert the available menu item and link the categories
            Store-->>MenuItems: menu item
            MenuItems-->>API: menu item
            API-->>Client: 201 Created { item }
        end
    end
```
