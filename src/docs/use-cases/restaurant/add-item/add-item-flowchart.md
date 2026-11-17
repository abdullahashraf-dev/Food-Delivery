```mermaid
flowchart TD
    Start(["POST /restaurants/:restaurantId/menus/:menuId/items"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid item and at least one category id?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> Categories{Every category id is on this menu?}
    Categories -- No --> Res404b[Return 404 Category not found]
    Categories -- Yes --> Save[(Create an available item and link the categories)]
    Save --> Res201([Return 201 Created + Item])
```
