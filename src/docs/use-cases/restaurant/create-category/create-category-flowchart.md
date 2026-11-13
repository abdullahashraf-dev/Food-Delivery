```mermaid
flowchart TD
    Start(["POST /restaurants/:restaurantId/menus/:menuId/categories"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid ids and title?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> Taken{Title already on this menu?}
    Taken -- Yes --> Res409[Return 409 Conflict]
    Taken -- No --> Save[(Create an active category)]
    Save --> Res201([Return 201 Created + Category])
```
