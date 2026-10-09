```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: GET /addresses<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else valid customer
        API->>Customers: listAddresses(customerId)
        Customers->>Addresses: getCustomerAddresses(customerId)
        Addresses->>Store: listByCustomer(customerId)
        Store-->>Addresses: addresses
        Addresses-->>Customers: customerId + addresses
        Customers-->>API: address list
        API-->>Client: 200 OK { customerId, addresses }
    end
```
