```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant Users as User Service
    participant DB as Database

    Customer->>App: Enters name, phone, password, optional email
    App->>API: POST /customers/register
    API->>Auth: registerCustomer(input)
    Auth->>Users: checkPhoneAndEmailAreAvailable(phone, email)

    alt Phone already registered
        Users-->>Auth: 409 Phone already registered
        Auth-->>API: 409 Conflict
        API-->>App: 409 Conflict
    else Email already registered
        Users-->>Auth: 409 Email already registered
        Auth-->>API: 409 Conflict
        API-->>App: 409 Conflict
    else Phone and email available
        Auth->>DB: BEGIN TRANSACTION
        Auth->>Users: createUserWithTypeCustomer(input)
        Auth->>DB: insert customer + OTP
        Auth->>DB: COMMIT
        Auth->>Auth: Queue OTP SMS (TODO; log in development)
        Auth-->>API: { customerId }
        API-->>App: 201 Created
        App-->>Customer: Show Verify Phone screen
    end
```
