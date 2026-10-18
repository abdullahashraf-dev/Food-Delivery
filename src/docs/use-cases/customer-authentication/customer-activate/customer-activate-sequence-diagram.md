```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant Users as User Service
    participant Customers as Customer Service

    Customer->>App: Enters phone and password
    App->>API: POST /customers/activate { phoneNumber, password }
    API->>Auth: activateAccount(input)
    Auth->>Users: getUserByPhone(phoneNumber)

    alt User missing or password mismatch
        Auth-->>API: 401 Unauthorized
        API-->>App: 401 Unauthorized
    else Not a customer
        Auth-->>API: 401 Unauthorized
        API-->>App: 401 Unauthorized
    else Phone not verified
        Auth-->>API: 403 Forbidden
        API-->>App: 403 Forbidden
    else Already active
        Auth-->>API: { customerId, isActive: true }
        API-->>App: 200 OK
        App-->>Customer: Ask them to log in
    else Deactivated verified customer
        Auth->>Customers: activateAccount(customerId)
        Customers-->>Auth: { customerId, isActive: true }
        Auth-->>API: { customerId, isActive: true }
        API-->>App: 200 OK
        App-->>Customer: Ask them to log in
    end
```
