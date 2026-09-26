```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: GET /addresses<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else valid customer header
        API->>Customers: listAddresses(customerId)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: listForCustomer(customerId)
            Addresses->>Store: listByCustomer(customerId)
            Store-->>Addresses: addresses
            Addresses-->>Customers: customerId + addresses
            Customers-->>API: address list
            API-->>Client: 200 OK { customerId, addresses }
        end
    end
```
