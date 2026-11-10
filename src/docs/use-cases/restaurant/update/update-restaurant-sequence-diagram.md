```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Auth as requireRestaurantAdminAuth
    participant Restaurants as Restaurant Service
    participant Store as Restaurant Repository

    Client->>API: PATCH /restaurants/:restaurantId { name?, logoUrl?, bannerUrl?, latitude?, longitude? }<br/>[Header: Authorization: Bearer]
    API->>Auth: verify restaurant admin access token

    alt access token missing, invalid, or not a restaurant admin
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else restaurantId is invalid, the body is empty, or latitude and longitude are not sent together
        API-->>Client: 400 Bad Request
    else valid restaurant admin
        API->>Restaurants: updateRestaurant(restaurantId, userId, sent fields)
        Restaurants->>Store: findById(restaurantId)
        Store-->>Restaurants: restaurant or null

        alt restaurant is null
            Restaurants-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else caller does not own the restaurant
            Restaurants-->>API: 403 Forbidden
            API-->>Client: 403 Forbidden
        else caller owns the restaurant
            Restaurants->>Store: update only the sent fields
            Store-->>Restaurants: updated restaurant
            Restaurants-->>API: restaurant
            API-->>Client: 200 OK { restaurant, latitude, longitude, status, isActive }
        end
    end
```
