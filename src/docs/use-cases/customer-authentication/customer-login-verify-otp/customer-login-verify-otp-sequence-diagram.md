```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant Users as User Service
    participant OTP as OTP Service
    participant Tokens as Refresh Token Service

    Customer->>App: Enters phone number and login code
    App->>API: POST /customers/login/verify-otp { phoneNumber, otp }
    API->>Auth: loginWithOtp(input)
    Auth->>Users: findUserByPhone(phoneNumber)

    alt Unknown, unverified, deactivated, or not a customer
        Auth-->>API: 400 Incorrect verification code
        API-->>App: 400 Bad Request
        App-->>Customer: Show error
    else Active verified customer
        Auth->>OTP: verifyOtp(userId, otp)
        alt Missing, expired, locked, or wrong code
            OTP-->>Auth: 400 or 429 error
            Auth-->>API: error
            API-->>App: 400 or 429
            App-->>Customer: Show error
        else Code accepted
            OTP-->>Auth: OTP marked used
            Auth->>Tokens: insertRefreshToken(userId, refreshToken)
            Auth-->>API: session
            API-->>App: 200 OK { accessToken, refreshToken, customerId }
            App-->>Customer: Logged in
        end
    end
```
