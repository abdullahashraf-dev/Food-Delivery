```mermaid
flowchart TD
    Start(["PATCH /customers/profile"]) --> Auth{Valid customer Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Active{Account active and phone verified?}
    Active -- No --> Res403[Return 403 Forbidden]
    Active -- Yes --> Validate{Body has fullName and/or email?}

    Validate -- No --> Res400[Return 400 Bad Request]
    Validate -- Yes --> Load[(Load customer and user by customerId)]
    Load --> Found{Customer and user exist?}
    Found -- No --> Res404[Return 404 Customer not found]

    Found -- Yes --> EmailSent{Email sent?}
    EmailSent -- No --> Save[(Update sent fields on user)]
    EmailSent -- Yes --> Taken{Email belongs to another user?}
    Taken -- Yes --> Res409[Return 409 Conflict: Email already registered]
    Taken -- No --> Save

    Save --> Map[Map updated profile]
    Map --> Res200([Return 200 OK + CustomerProfile])
```
