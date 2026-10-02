```mermaid
flowchart TD
    Start(["GET /customers/orders?status&page&limit"]) --> CheckAuth{Valid x-customer-id header?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> ValidateQuery{Valid query params: status, page, limit?}

    ValidateQuery -- No --> Res400[400 Bad Request]
    ValidateQuery -- Yes --> LoadCustomer[(Load customer by customerId)]

    LoadCustomer --> CustomerExists{Customer exists?}
    CustomerExists -- No --> Res401Customer[401 Unauthorized: Customer not found]
    CustomerExists -- Yes --> LoadOrders[(Query orders by customerId newest first with pagination)]

    LoadOrders --> OrdersFound{Has orders?}
    OrdersFound -- No --> Res200Empty(["200 OK with empty orders list [] & total: 0"])
    OrdersFound -- Yes --> MapHistory[Map orders with item counts & snapshots]
    MapHistory --> Res200(["200 OK with paginated order history"])
```
