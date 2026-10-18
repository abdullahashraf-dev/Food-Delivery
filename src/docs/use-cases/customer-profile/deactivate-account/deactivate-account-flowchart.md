```mermaid
flowchart TD
    Start([POST /customers/deactivate]) --> Auth{Valid customer Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Active{Account active and phone verified?}
    Active -- No --> Res403[Return 403 Forbidden]
    Active -- Yes --> InProgress{Order pending, confirmed, preparing, or on the way?}
    InProgress -- Yes --> Res409[Return 409 Conflict]
    InProgress -- No --> Save[(Set is_active false and revoke refresh tokens)]
    Save --> Res200([Return 200 OK: customerId, isActive false])
```
