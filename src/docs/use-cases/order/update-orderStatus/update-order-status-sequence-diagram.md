```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant
    participant API as Order Controller
    participant Orders as Order Service
    participant DB as Database

    Client->>API: PATCH /orders/{orderId}/status { status }<br/>[Header: x-restaurant-id]

    API->>API: requireOrderStatusActor (valid restaurant header, no customer header)

    alt Missing or invalid actor header
        API-->>Client: 401 Unauthorized
    else Customer header used
        API-->>Client: 403 Forbidden
    else Invalid orderId or status
        API-->>Client: 400 Bad Request
    else Valid request
        API->>Orders: updateOrderStatus(restaurantId, orderId, status)

        Orders->>DB: BEGIN TRANSACTION (runInTransaction)
        Orders->>DB: getOrderByIdAndRestaurantIdForUpdate(orderId, restaurantId)

        alt Order not found for this restaurant
            DB-->>Orders: null
            Orders-->>API: 404 Order not found
            API-->>Client: 404 Not Found
        else Unknown transition
            Orders-->>API: 409 Invalid status transition
            API-->>Client: 409 Conflict
        else Allowed transition
            Orders->>DB: updateOrderStatus(status, confirmedAt if confirmed)
            Orders->>DB: insertTrackingOrder(orderId, status)
            Orders->>DB: getOrderItems(orderId)
            Orders->>DB: COMMIT TRANSACTION
            DB-->>Orders: Transaction committed

            Orders-->>API: order
            API-->>Client: 200 OK (OrderDetailsResponseDto)
        end
    end
```
