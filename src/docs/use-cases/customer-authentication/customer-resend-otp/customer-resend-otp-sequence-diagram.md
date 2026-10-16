```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant OTP as OTP Service

    Customer->>App: Taps Resend code
    App->>API: POST /customers/resend-otp { customerId }
    API->>Auth: resendOtp(input)
    Auth->>Auth: Load customer by customerId

    alt Customer not found
        Auth-->>API: 404 Not Found
        API-->>App: 404 Not Found
    else Phone already verified
        Auth-->>API: 409 Conflict
        API-->>App: 409 Conflict
    else Unverified customer
        Auth->>OTP: createOtp(userId)
        Auth->>Auth: Queue OTP SMS (TODO; log in development)
        Auth-->>API: { customerId }
        API-->>App: 200 OK
        App-->>Customer: Show new code sent
    end
```
