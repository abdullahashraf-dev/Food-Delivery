```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Browse as Customer Restaurant Service
    participant Restaurants as Restaurant Service
    participant Store as Restaurant Repository

    Client->>API: GET /restaurants/recommended?limit

    alt limit is invalid
        API-->>Client: 400 Bad Request
    else query is valid
        API->>Browse: getRecommendedRestaurants(limit)
        Browse->>Restaurants: getTopRatedRestaurants(skip 0, take limit)
        Restaurants->>Store: getTopRatedRestaurants(skip 0, take limit)
        Store-->>Restaurants: restaurants
        Restaurants-->>Browse: restaurants
        Browse-->>API: restaurants
        API-->>Client: 200 OK { restaurants, limit }
    end
```
