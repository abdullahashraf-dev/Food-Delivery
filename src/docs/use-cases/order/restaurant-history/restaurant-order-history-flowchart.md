```mermaid
flowchart TD
    Start(["GET /restaurants/:restaurantId/orders"]) --> Validate{Valid restaurantId and query?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadRestaurant[(Load restaurant)]
    LoadRestaurant --> Exists{Restaurant exists?}
    Exists -- No --> Res404[404 Restaurant not found]
    Exists -- Yes --> LoadOrders[(Orders by restaurantId newest first)]
    LoadOrders --> Res200(["200 paginated history"])
```
