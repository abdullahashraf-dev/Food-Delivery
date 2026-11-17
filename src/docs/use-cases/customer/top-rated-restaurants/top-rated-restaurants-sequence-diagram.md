```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Browse as Customer Restaurant Service
    participant Restaurants as Restaurant Service
    participant Store as Restaurant Repository

    Client->>API: GET /restaurants/top-rated?page&limit

    alt page or limit is invalid
        API-->>Client: 400 Bad Request
    else query is valid
        API->>Browse: getTopRatedRestaurants(page, limit)
        Browse->>Restaurants: getTopRatedRestaurants(skip, take)
        Restaurants->>Store: findRestaurantsByRating(skip, take)
        Store-->>Restaurants: restaurants and total
        Restaurants-->>Browse: restaurants and total
        Browse-->>API: page
        API-->>Client: 200 OK { restaurants, page, limit, total }
    end
```
