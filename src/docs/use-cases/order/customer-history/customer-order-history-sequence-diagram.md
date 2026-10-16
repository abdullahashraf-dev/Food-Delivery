```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Orders as Order Service
    participant Store as Order Repository

    Client->>API: GET /customers/orders?status&page&limit<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else valid customer
        API->>API: validateRequest query (status, page, limit)

        alt invalid query params
            API-->>Client: 400 Bad Request
        else valid query
            API->>Customers: getCustomerOrders(customerId, query)
            Customers->>Orders: getCustomerOrders(customerId, query)
            Orders->>Store: findByCustomerId(customerId, status, skip, take)
            Store-->>Orders: { rows, total }
            Orders-->>Customers: { customerId, orders, page, limit, total }
            Customers-->>API: paginated history
            API-->>Client: 200 OK { customerId, orders, page, limit, total }
        end
    end
```
