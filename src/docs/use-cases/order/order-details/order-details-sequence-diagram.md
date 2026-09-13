```mermaid
sequenceDiagram
    actor Customer
    participant API as Order API
    participant DB as Database

    Customer->>API: GET /orders/{orderId}

    API->>API: Validate authentication

    alt User is not authenticated
        API-->>Customer: Return authentication error
    else User is authenticated
        API->>DB: Load complete order by orderId and customerId

        alt Order does not exist or belongs to another user
            DB-->>API: No order found
            API-->>Customer: Return order not found error
        else Order found
            DB-->>API: Return complete order details
            API->>API: Build order details DTO
            API-->>Customer: Return order details
        end
    end
```
