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

    Client->>API: DELETE /restaurants/:restaurantId/menus/:menuId/categories/:categoryId<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else an id is invalid
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: deleteMenuCategory(restaurantId, menuId, categoryId, userId)
        Restaurants->>RestaurantStore: getRestaurantMenu(restaurantId, menuId, userId)

        alt menu is missing, or the caller does not own its restaurant
            Restaurants-->>API: 404 Menu not found
            API-->>Client: 404 Menu not found
        else category is not on this menu
            Restaurants->>Categories: deleteCategory(menuId, categoryId)
            Categories->>Store: find the category on this menu
            Categories-->>API: 404 Category not found
            API-->>Client: 404 Category not found
        else category still has items
            Categories->>Store: checkCategoryHasItems(categoryId)
            Categories-->>API: 409 Category still has items
            API-->>Client: 409 Conflict
        else category has no items
            Categories->>Store: deleteCategoryIfEmpty(categoryId)
            Store-->>Categories: category
            Categories-->>API: category
            API-->>Client: 200 OK { category }
        end
    end
```
