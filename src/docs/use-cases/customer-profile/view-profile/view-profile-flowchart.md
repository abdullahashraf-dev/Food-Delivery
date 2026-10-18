```mermaid
flowchart TD
    Start(["GET /customers/profile"]) --> Auth{Valid customer Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Active{Account active and phone verified?}
    Active -- No --> Res403[Return 403 Forbidden]
    Active -- Yes --> Load[(Load customer and user by customerId)]

    Load --> Found{Customer and user exist?}
    Found -- No --> Res404[Return 404 Customer not found]
    Found -- Yes --> Map[Map fullName, phoneNumber, email, phoneVerified, isActive]
    Map --> Res200([Return 200 OK + CustomerProfile])
```
