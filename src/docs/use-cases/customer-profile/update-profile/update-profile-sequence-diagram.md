```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Auth as requireCustomerAuth
    participant Customers as Customer Service
    participant Users as User Service
    participant Store as User Repository

    Client->>API: PATCH /customers/profile { fullName?, email? }<br/>[Header: Authorization: Bearer]
    API->>Auth: verify access token and load active customer

    alt access token missing or invalid
        Auth-->>API: 401 Unauthorized
        API-->>Client: 401 Unauthorized
    else account deactivated or phone not verified
        Auth-->>API: 403 Forbidden
        API-->>Client: 403 Forbidden
    else body has no fields
        API-->>Client: 400 Bad Request
    else valid customer
        API->>Customers: updateProfile(customerId, body)
        Customers->>Customers: getCustomerById(customerId)

        alt customer or user missing
            Customers-->>API: 404 Customer not found
            API-->>Client: 404 Customer not found
        else email belongs to another user
            Customers->>Users: checkEmailIsAvailable(email, userId)
            Users->>Store: getUserByEmail(email)
            Store-->>Users: other user
            Users-->>API: 409 Email already registered
            API-->>Client: 409 Conflict
        else fields are valid
            Customers->>Users: updateProfile(userId, sent fields)
            Users->>Store: updateProfile(userId, sent fields)
            Store-->>Users: updated
            Users-->>Customers: done
            Customers-->>API: profile
            API-->>Client: 200 OK { customerId, fullName, phoneNumber, email, phoneVerified, isActive }
        end
    end
```