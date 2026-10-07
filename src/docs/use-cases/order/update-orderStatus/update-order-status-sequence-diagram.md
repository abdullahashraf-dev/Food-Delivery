```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant or Delivery Driver
    participant API as Order Controller
    participant Orders as Order Service
    participant Rest as Restaurant Service
    participant DB as Database

    Client->>API: PATCH /orders/{orderId}/status { status }<br/>[Header: x-restaurant-id OR x-driver-id]

    API->>API: requireOrderStatusActor (exactly one valid header, no customer header)

    alt Missing or invalid actor header
        API-->>Client: 401 Unauthorized
    else Both restaurant and driver headers
        API-->>Client: 400 Bad Request
    else Customer header used
        API-->>Client: 403 Forbidden
    else Invalid orderId or status
        API-->>Client: 400 Bad Request
    else Valid request
        API->>Orders: updateOrderStatus(actor, orderId, status)

        alt Actor is restaurant
            Orders->>Rest: getById(restaurantId)
            Rest-->>Orders: restaurant or 404
        end

        Orders->>DB: BEGIN TRANSACTION (runInTransaction)
        Orders->>DB: getOrderByIdForUpdate(orderId)

        alt Order not found
            DB-->>Orders: null
            Orders-->>API: 404 Order not found
            API-->>Client: 404 Not Found
        else Restaurant actor owns no order
            Orders-->>API: 403 Forbidden
            API-->>Client: 403 Forbidden
        else Unknown transition
            Orders-->>API: 409 Invalid status transition
            API-->>Client: 409 Conflict
        else Wrong actor for transition
            Orders-->>API: 409 Restaurant-only / driver-only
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
