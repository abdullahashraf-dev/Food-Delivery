```mermaid
flowchart TD
    Start(["PATCH /restaurants/:restaurantId/menus/:menuId/items/:itemId"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{At least one valid item field?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> Item{Item is on this menu?}
    Item -- No --> Res404b[Return 404 Item not found]
    Item -- Yes --> Categories{Category ids, if sent, are all on this menu?}
    Categories -- No --> Res404c[Return 404 Category not found]
    Categories -- Yes --> Save[(Save the sent fields and replace categories on this menu)]
    Save --> Res200([Return 200 OK + Item])
```
