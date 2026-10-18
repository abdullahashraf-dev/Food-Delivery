```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Store as Customer Repository

    Client->>API: GET /customers/profile<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else valid customer
        API->>Customers: getProfile(customerId)
        Customers->>Store: getCustomer({ customerId })
        Store-->>Customers: customer + user or null

        alt customer or user missing
            Customers-->>API: 404 Customer not found
            API-->>Client: 404 Customer not found
        else customer exists
            Customers-->>API: profile
            API-->>Client: 200 OK { customerId, fullName, phoneNumber, email, phoneVerified, isActive }
        end
    end
```
