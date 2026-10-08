```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer
    participant MW as Middleware
    participant Ctrl as Customer Controller
    participant Cust as Customer Service
    participant Orders as Order Service
    participant DB as Database

    Client->>MW: GET /customers/orders/{orderId}/track<br/>[Header: x-customer-id]

    alt Invalid order id
        MW-->>Client: 400 Bad Request
    else Missing/invalid customer header
        MW-->>Client: 401 Unauthorized
    else Deactivated account
        MW-->>Client: 403 Forbidden
    else Valid request
        MW->>Ctrl: trackOrderStatus(customerId, orderId)
        Ctrl->>Cust: trackOrderStatus(customerId, orderId)
        Cust->>DB: find customer by id
        DB-->>Cust: customer (or 404/403)
        Cust->>Orders: getOrderDetails(customerId, orderId)
        Orders->>DB: getOrderByIdAndCustomerId(orderId, customerId)
        DB-->>Orders: order or null

        alt Order not found / not owned
            Orders-->>Ctrl: 404 Order not found
            Ctrl-->>Client: 404 Not Found
        else Found
            Orders-->>Cust: order
            Cust-->>Ctrl: order
            Ctrl->>Ctrl: toTrackOrderStatus(order)
            Ctrl-->>Client: 200 OK (TrackOrderStatusResponseDto)
        end
    end
```
