```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant Users as User Service

    Customer->>App: Enters phone and password
    App->>API: POST /customers/login { phoneNumber, password }
    API->>Auth: login(input)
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
    else Account deactivated
        Auth-->>API: 403 Forbidden
        API-->>App: 403 Forbidden
    else Active verified customer
        Auth->>Auth: Issue access and refresh tokens
        Auth-->>API: session
        API-->>App: 200 OK { accessToken, refreshToken, customerId }
        App-->>Customer: Show customer home screen
    end
```
