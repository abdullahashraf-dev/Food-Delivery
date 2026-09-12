```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Orders as Order Service
    participant Restaurants as Restaurant Repository
    participant Store as Order Repository

    Client->>API: GET /restaurants/:restaurantId/orders?status&page&limit
    API->>API: validateRequest params + query

    alt invalid restaurantId or query
        API-->>Client: 400 Bad Request
    else valid input
        API->>Orders: listForRestaurant(restaurantId, query)
        Orders->>Restaurants: findById(restaurantId)
        Restaurants-->>Orders: restaurant or null

        alt restaurant is null
            Orders-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else restaurant exists
            Orders->>Store: findByRestaurantId(restaurantId, status, page, limit)
            Store-->>Orders: rows + total
            Orders-->>API: paginated history
            API-->>Client: 200 OK { restaurantId, orders, page, limit, total }
        end
    end
```
