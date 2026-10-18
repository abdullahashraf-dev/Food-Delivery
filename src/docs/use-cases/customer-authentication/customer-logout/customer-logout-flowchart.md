```mermaid
flowchart TD
    Start([POST /customers/logout]) --> CheckInput{Valid refreshToken?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> VerifyJwt{Refresh JWT valid?}
    VerifyJwt -- No --> Res401[Return 401 Unauthorized]

    VerifyJwt -- Yes --> Lookup[(Load stored refresh token hash)]
    Lookup --> Active{Token active and owned by this user?}
    Active -- No --> Res200([Return 200 OK: already signed out])
    Active -- Yes --> Revoke[(Set revoked_at)]
    Revoke --> Res200
```
