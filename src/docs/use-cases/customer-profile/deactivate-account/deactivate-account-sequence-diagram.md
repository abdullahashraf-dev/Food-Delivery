```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Orders as Order Service
    participant Store as Customer Repository
    participant Refresh as Refresh Token Service

    Client->>API: POST /customers/deactivate<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else valid customer
        API->>Customers: deactivateAccount(customerId, userId)
        Customers->>Orders: CustomerhasInProgressOrder(customerId)

        alt order in progress
            Orders-->>Customers: true
            Customers-->>API: 409 Conflict
            API-->>Client: 409 Conflict
        else no order in progress
            Customers->>Store: set is_active false
            Customers->>Refresh: revokeAllForUser(userId)
            Customers-->>API: { customerId, isActive: false }
            API-->>Client: 200 OK
        end
    end
```
