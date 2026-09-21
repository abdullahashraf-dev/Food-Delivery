```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Customers as Customer Service
    participant Orders as Order Service
    participant Store as Order Repository

    Client->>API: GET /customers/orders?status&page&limit<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader middleware

    alt x-customer-id header missing or invalid
        API-->>Client: 401 Unauthorized
    else valid customer header
        API->>API: validateRequest query (status, page, limit)

        alt invalid query params
            API-->>Client: 400 Bad Request
        else valid query
            API->>Customers: listOrders(customerId, query)
            Customers->>Customers: getCustomerById(customerId)

            alt customer not found
                Customers-->>API: 401 Unauthorized
                API-->>Client: 401 Unauthorized
            else customer exists
                Customers->>Orders: listForCustomer(customerId, query)
                Orders->>Store: findByCustomerId(customerId, status, skip, take)
                Store-->>Orders: { rows, total }
                Orders-->>Customers: { customerId, orders, page, limit, total }
                Customers-->>API: paginated history
                API-->>Client: 200 OK { customerId, orders, page, limit, total }
            end
        end
    end
```

