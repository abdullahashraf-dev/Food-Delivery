```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: PATCH /addresses/:addressId<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else params or body invalid
        API-->>Client: 400 Bad Request
    else valid customer
        API->>Customers: updateAddress(customerId, addressId, body)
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
```
