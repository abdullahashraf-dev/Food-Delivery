```mermaid
flowchart TD
    Start(["POST /addresses"]) --> CheckAuth{Valid Bearer access token?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> ValidateBody{Valid body?}
    ValidateBody -- No --> Res400[400 Bad Request]
    ValidateBody -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Count{Any active addresses?}
    Count -- No --> SaveDefault[(Insert as default)]
    Count -- Yes --> Flag{isDefault true?}
    Flag -- Yes --> Tx[(Clear other defaults, then insert as default)]
    Flag -- No --> Save[(Insert with isDefault false)]
    SaveDefault --> Res201(["201 Created"])
    Tx --> Res201
    Save --> Res201
```
