```mermaid
flowchart TD
    Start(["GET /restaurants/:restaurantId/menu"]) --> Validate{Valid restaurant id?}
    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Active{Restaurant exists and is active?}
    Active -- No --> Res404[Return 404 Restaurant not found]
    Active -- Yes --> Menu{Enabled menu exists?}
    Menu -- No --> Res404b[Return 404 Menu not found]
    Menu -- Yes --> Map[Group available items by active category]
    Map --> Res200([Return 200 OK + Menu])
```
