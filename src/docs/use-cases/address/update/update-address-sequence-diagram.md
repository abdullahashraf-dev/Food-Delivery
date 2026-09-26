```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: PATCH /addresses/:addressId<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else params or body invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: updateAddress(customerId, addressId, body)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: update(customerId, addressId, body)

            alt body has no fields
                Addresses-->>API: 400 Bad Request
                API-->>Client: 400 Bad Request
            else address not found
                Addresses->>Store: getById(customerId, addressId)
                Store-->>API: 404 Address not found
                API-->>Client: 404 Address not found
            else clearing the only default
                Addresses-->>API: 409 Conflict
                API-->>Client: 409 Conflict
            else address updated
                Addresses->>Store: transaction: update row, clear other defaults when needed
                Store-->>API: address
                API-->>Client: 200 OK
            end
        end
    end
```
