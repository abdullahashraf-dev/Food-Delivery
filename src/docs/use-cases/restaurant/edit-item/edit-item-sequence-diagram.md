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

    Client->>API: PATCH /restaurants/:restaurantId/menus/:menuId/items/:itemId<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else the body is empty or a field is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: editMenuItem(restaurantId, menuId, itemId, userId, changes)
        Restaurants->>RestaurantStore: getRestaurantMenu(restaurantId, menuId, userId)

        alt menu is missing, or the caller does not own its restaurant
            Restaurants-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else the item is not on this menu
            Restaurants->>MenuItems: editMenuItem(restaurantId, menuId, itemId, changes)
            MenuItems->>Store: getMenuItem(restaurantId, menuId, itemId)
            Store-->>API: 404 Item not found
            API-->>Client: 404 Item not found
        else a sent category is not on this menu
            MenuItems->>Categories: getCategoriesOnMenu(menuId, categoryIds)
            Categories-->>API: 404 Category not found
            API-->>Client: 404 Category not found
        else the sent fields are valid
            MenuItems->>Store: update the item and replace its categories on this menu
            Store-->>MenuItems: menu item
            MenuItems-->>API: menu item
            API-->>Client: 200 OK { item }
        end
    end
```
