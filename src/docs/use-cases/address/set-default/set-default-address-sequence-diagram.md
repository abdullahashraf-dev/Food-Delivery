```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: PUT /addresses/:addressId/default<br/>[Header: Authorization: Bearer]
    API->>API: requireCustomerAuth + validateRequest params

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else addressId invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: setDefaultAddress(customerId, addressId)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: setDefault(customerId, addressId)
            Addresses->>Store: getById(customerId, addressId)

            alt not found
                Store-->>API: 404 Address not found
                API-->>Client: 404 Address not found
            else already default
                Addresses-->>API: address
                API-->>Client: 200 OK
            else not default
                Addresses->>Store: transaction: clear other defaults, set isDefault true
                Store-->>API: address
                API-->>Client: 200 OK
            end
        end
    end
```
