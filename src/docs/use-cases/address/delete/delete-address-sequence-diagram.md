```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: DELETE /addresses/:addressId<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else addressId invalid
        API-->>Client: 400 Bad Request
    else valid customer
        API->>Customers: deleteAddress(customerId, addressId)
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
```
