```mermaid
flowchart TD
    Start([PATCH /orders/:orderId/status]) --> Actor{Valid x-restaurant-id?}
    Actor -- No --> Res401[401 Unauthorized]
    Actor -- Customer header present --> Res403[403 Forbidden: customers cannot update status]
    Actor -- Yes --> Validate{Valid orderId and status body?}

    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> Load[(Load order by orderId and restaurantId, FOR UPDATE lock)]

    Load --> Found{Order found for this restaurant?}
    Found -- No --> Res404[404 Order not found]
    Found -- Yes --> Transition[Compute current -> requested transition]

    Transition --> Valid{Transition defined?}
    Valid -- No --> Res409[409 Invalid status transition]
    Valid -- Yes --> Tx[Begin Database Transaction]

    subgraph Persistence [Write-Only Transaction]
        Tx --> W1[Set order status]
        W1 --> W2[Set confirmedAt when confirmed]
        W2 --> W3[Insert OrderTracking row]
        W3 --> Commit[(Commit Transaction)]
    end

    Commit --> Res200([200 OK + OrderDetailsResponse])
```
