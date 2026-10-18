```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant API as Auth Controller
    participant Auth as Customer Auth Service
    participant Refresh as Refresh Token Service

    Customer->>App: Taps log out
    App->>API: POST /customers/logout { refreshToken }
    API->>Auth: logout(input)
    Auth->>Auth: Verify refresh JWT

    alt Invalid JWT
        Auth-->>API: 401 Unauthorized
        API-->>App: 401 Unauthorized
    else Valid JWT
        Auth->>Refresh: revokePresentedToken(userId, refreshToken)

        alt Hash missing, expired, revoked, or owned by someone else
            Refresh-->>Auth: no change
        else Active token for this user
            Refresh->>Refresh: Set revoked_at
        end

        Auth-->>API: done
        API-->>App: 200 OK Logged out
        App-->>Customer: Show login screen
    end
```
