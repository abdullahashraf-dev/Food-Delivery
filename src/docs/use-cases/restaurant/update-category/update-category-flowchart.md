```mermaid
flowchart TD
    Start(["PATCH /restaurants/:restaurantId/menus/:menuId/categories/:categoryId"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid ids and at least one field?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> OnMenu{Category is on this menu?}
    OnMenu -- No --> Res404b[Return 404 Category not found]
    OnMenu -- Yes --> Taken{Title already used by another category?}
    Taken -- Yes --> Res409[Return 409 Conflict]
    Taken -- No --> Save[(Update the sent fields)]
    Save --> Res200([Return 200 OK + Category])
```
