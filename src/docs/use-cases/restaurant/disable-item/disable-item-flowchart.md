```mermaid
flowchart TD
    Start(["POST /restaurants/:restaurantId/menus/:menuId/items/:itemId/disable"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid ids?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Owned{Menu belongs to a restaurant this caller owns?}
    Owned -- No --> Res404[Return 404 Menu not found]
    Owned -- Yes --> Item{Item is on this menu?}
    Item -- No --> Res404b[Return 404 Item not found]
    Item -- Yes --> Available{Already unavailable?}
    Available -- Yes --> Res200([Return 200 OK + Item])
    Available -- No --> Save[(Set isAvailable false)]
    Save --> Res200
```
