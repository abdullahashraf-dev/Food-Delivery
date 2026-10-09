```mermaid
flowchart TD
    Start(["PATCH /addresses/:addressId"]) --> CheckAuth{Valid Bearer access token?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> Validate{Valid params and body?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load{Address belongs to customer?}
    Load -- No --> Res404[404 Address not found]
    Load -- Yes --> Default{Setting isDefault false on the only default?}
    Default -- Yes --> Res409[409 Conflict]
    Default -- No --> Write{isDefault true?}
    Write -- Yes --> Tx[(Clear other defaults, then update)]
    Write -- No --> Save[(Update sent fields)]
    Tx --> Res200(["200 OK"])
    Save --> Res200
```
