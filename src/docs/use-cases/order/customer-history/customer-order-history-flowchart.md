```mermaid
flowchart TD
    Start(["GET /customers/orders?status&page&limit"]) --> CheckAuth{Valid Bearer access token?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> LoadCustomer[(Load active verified customer by userId)]

    LoadCustomer --> CustomerOk{Customer active and phone verified?}
    CustomerOk -- No --> Res403[403 Forbidden]
    CustomerOk -- Yes --> ValidateQuery{Valid query params: status, page, limit?}

    ValidateQuery -- No --> Res400[400 Bad Request]
    ValidateQuery -- Yes --> LoadOrders[(Query orders by customerId newest first with pagination)]

    LoadOrders --> OrdersFound{Has orders?}
    OrdersFound -- No --> Res200Empty(["200 OK with empty orders list [] and total 0"])
    OrdersFound -- Yes --> MapHistory[Map orders with item counts and snapshots]
    MapHistory --> Res200(["200 OK with paginated order history"])
```
