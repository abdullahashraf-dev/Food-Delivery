```mermaid
flowchart TD
    Start([POST /customers/activate]) --> CheckInput{Valid phoneNumber and password?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> LoadUser[(Load user by phone)]

    LoadUser --> UserExists{User exists and password matches?}
    UserExists -- No --> Res401[Return 401 Unauthorized: Invalid credentials]

    UserExists -- Yes --> IsCustomer{User is a customer?}
    IsCustomer -- No --> Res401

    IsCustomer -- Yes --> PhoneVerified{Phone verified?}
    PhoneVerified -- No --> Res403[Return 403 Forbidden: Phone not verified]

    PhoneVerified -- Yes --> Already{Account already active?}
    Already -- Yes --> Res200([Return 200 OK: customerId, isActive true])
    Already -- No --> Enable[(Set is_active true)]
    Enable --> Res200
```
