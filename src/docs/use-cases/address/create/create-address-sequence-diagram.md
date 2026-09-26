```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: POST /addresses { city, area, street, ... }<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest body

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else body invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: createAddress(customerId, body)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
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
    end
```
