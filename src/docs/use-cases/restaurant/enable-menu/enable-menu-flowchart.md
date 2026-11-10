```mermaid
flowchart TD
    Start(["POST /restaurants/:restaurantId/menus/:menuId/enable"]) --> Auth{Valid restaurant admin Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Validate{Valid restaurant and menu ids?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Load[(Load restaurant by id)]

    Load --> Found{Restaurant exists?}
    Found -- No --> Res404[Return 404 Restaurant not found]
    Found -- Yes --> Owner{Caller owns this restaurant?}
    Owner -- No --> Res403[Return 403 Forbidden]
    Owner -- Yes --> Menu{Menu belongs to this restaurant?}
    Menu -- No --> Res404b[Return 404 Menu not found]
    Menu -- Yes --> Active{Already active?}
    Active -- Yes --> Res200([Return 200 OK + Menu])
    Active -- No --> Save[(Make this the only active menu)]
    Save --> Res200
```
