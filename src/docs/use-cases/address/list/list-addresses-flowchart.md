```mermaid
flowchart TD
    Start(["GET /addresses"]) --> CheckAuth{Valid Bearer access token?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load[(Load addresses where deleted_at is null, default first)]
    Load --> Res200(["200 OK with customerId and addresses"])
```
