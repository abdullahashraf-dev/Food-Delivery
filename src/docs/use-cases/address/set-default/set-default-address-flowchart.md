```mermaid
flowchart TD
    Start(["PUT /addresses/:addressId/default"]) --> CheckAuth{Valid Bearer access token?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> Validate{Valid addressId?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load{Address belongs to customer?}
    Load -- No --> Res404[404 Address not found]
    Load -- Yes --> Already{Already default?}
    Already -- Yes --> Res200(["200 OK, unchanged"])
    Already -- No --> Tx[(Clear other defaults, set this one)]
    Tx --> Res200b(["200 OK"])
```
