```mermaid
flowchart TD
    Start(["DELETE /addresses/:addressId"]) --> CheckAuth{Valid Bearer access token?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> Validate{Valid addressId?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load{Address belongs to customer?}
    Load -- No --> Res404[404 Address not found]
    Load -- Yes --> Soft[(Set deleted_at)]
    Soft --> WasDefault{Was default?}
    WasDefault -- Yes --> Promote[(Set newest remaining address as default)]
    WasDefault -- No --> Res200(["200 OK"])
    Promote --> Res200
```
