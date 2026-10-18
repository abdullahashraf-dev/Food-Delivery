```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant Users as User Service
    participant OTP as OTP Service

    Customer->>App: Enters phone number
    App->>API: POST /customers/forgot-password { phoneNumber }
    API->>Auth: forgotPassword(input)
    Auth->>Users: findUserByPhone(phoneNumber)

    alt Unknown, unverified, deactivated, or not a customer
        Auth-->>API: no code stored
        API-->>App: 200 OK same message
        App-->>Customer: Show code sent
    else Active verified customer
        Auth->>OTP: createOtp(userId)
        Auth->>Auth: Queue OTP SMS (TODO; log in development)
        Auth-->>API: done
        API-->>App: 200 OK same message
        App-->>Customer: Show code sent
    end
```
