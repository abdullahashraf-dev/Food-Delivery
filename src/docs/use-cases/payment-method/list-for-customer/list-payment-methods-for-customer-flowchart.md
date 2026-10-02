```mermaid
flowchart TD
    Start(["GET /payment-methods"]) --> CheckAuth{Valid x-customer-id header?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> LoadMethods["Load active methods left-joined to preferred for this customer"]
    LoadMethods --> Res200(["200 OK with customerId and paymentMethods"])
```
