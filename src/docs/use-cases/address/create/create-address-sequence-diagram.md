```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: POST /addresses { city, area, street, ... }<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else body invalid
        API-->>Client: 400 Bad Request
    else valid customer
        API->>Customers: createAddress(customerId, body)
        Customers->>Addresses: create(customerId, body)
        Addresses->>Store: createForCustomer(customerId, body)
        alt first address or isDefault true
            Store->>Store: transaction: clear defaults, insert isDefault true
        else not default
            Store->>Store: insert isDefault false
        end
        Store-->>Addresses: address
        Addresses-->>Customers: address
        Customers-->>API: address
        API-->>Client: 201 Created
    end
```
