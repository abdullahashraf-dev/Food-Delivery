```mermaid
flowchart TD
    Start(["DELETE /restaurants/:restaurantId/menus/:menuId/categories/:categoryId"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid ids?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> OnMenu{Category is on this menu?}
    OnMenu -- No --> Res404b[Return 404 Category not found]
    OnMenu -- Yes --> Items{Category has any linked items?}
    Items -- Yes --> Res409[Return 409 Conflict]
    Items -- No --> Remove[(Delete the category)]
    Remove --> Res200([Return 200 OK + Category])
```
