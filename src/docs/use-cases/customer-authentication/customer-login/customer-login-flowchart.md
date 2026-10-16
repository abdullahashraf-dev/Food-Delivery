```mermaid
flowchart TD
    Start([POST /customers/login]) --> CheckInput{Valid phoneNumber and password?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> LoadUser[(Load user by phone)]

    LoadUser --> UserExists{User exists and password matches?}
    UserExists -- No --> Res401[Return 401 Unauthorized: Invalid credentials]

    UserExists -- Yes --> IsCustomer{User is an active customer type?}
    IsCustomer -- No --> Res401

    IsCustomer -- Yes --> PhoneVerified{Phone verified?}
    PhoneVerified -- No --> Res403Unverified[Return 403 Forbidden: Phone not verified]

    PhoneVerified -- Yes --> IsActive{Customer is active?}
    IsActive -- No --> Res403Deactivated[Return 403 Forbidden: Account deactivated]

    IsActive -- Yes --> IssueSession[(Sign access + refresh tokens)]
    IssueSession --> Res200([Return 200 OK + session])
```
