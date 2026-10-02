```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: DELETE /addresses/:addressId<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest params

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else addressId invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: deleteAddress(customerId, addressId)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: remove(customerId, addressId)
            Addresses->>Store: getById(customerId, addressId)

            alt not found
                Store-->>API: 404 Address not found
                API-->>Client: 404 Address not found
            else found
                Addresses->>Store: transaction: softRemove
                alt address was default
                    Store->>Store: promote newest remaining address
                end
                Store-->>API: deleted address
                API-->>Client: 200 OK
            end
        end
    end
```
