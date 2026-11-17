```mermaid
flowchart TD
    Start(["GET /restaurants/:restaurantId/menus/:menuId/categories"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid restaurant id and menu id?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> Categories[(Load every category on this menu)]
    Categories --> Res200([Return 200 OK + Categories])
```
