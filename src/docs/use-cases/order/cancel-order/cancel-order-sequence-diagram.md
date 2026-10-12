```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer or Restaurant
    participant API as Order Controller
    participant Orders as Order Service
    participant DB as Database

    Client->>API: PATCH /orders/{orderId}/cancel { reason? }<br/>[Header: x-customer-id OR x-restaurant-id]

    API->>API: requireOrderActor (exactly one valid header)

    alt Missing or invalid actor header
        API-->>Client: 401 Unauthorized
    else Both headers provided
        API-->>Client: 400 Bad Request
    else Invalid orderId or body
        API-->>Client: 400 Bad Request
    else Valid request
        API->>Orders: cancelOrder(actor, orderId, reason)

        alt Actor is customer
            Orders->>Orders: requireActiveCustomer(customerId)
        end

        Orders->>DB: BEGIN TRANSACTION (runInTransaction)
        Orders->>DB: lockCustomerOrder / lockRestaurantOrder(orderId, ownerId)

        alt Order not found for this owner
            DB-->>Orders: null
            Orders-->>API: 404 Order not found
            API-->>Client: 404 Not Found
        else Status not cancelable for actor
            Orders-->>API: 409 Conflict (NOT_CANCELABLE)
            API-->>Client: 409 Conflict
        else Cancelable
            Orders->>DB: markOrderCanceled (status canceled, cancelledAt, cancellationInfo)
            Orders->>DB: insertTrackingOrder(orderId, canceled)
            Orders->>DB: cancelPendingTransactions(orderId)
            Orders->>DB: getOrderItems(orderId)
            Orders->>DB: COMMIT TRANSACTION
            DB-->>Orders: Transaction committed

            Orders-->>API: order
            API-->>Client: 200 OK (OrderDetailsResponseDto)
        end
    end
```
