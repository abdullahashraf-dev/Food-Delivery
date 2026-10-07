```mermaid
flowchart TD
    Start([PATCH /orders/:orderId/status]) --> Actor{Exactly one of x-restaurant-id or x-driver-id?}
    Actor -- No --> Res400_401[400 Bad Request / 401 Unauthorized]
    Actor -- Customer header present --> Res403[403 Forbidden: customers cannot update status]
    Actor -- Yes --> Validate{Valid orderId and status body?}

    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> Identify{Actor type?}

    Identify -- restaurant --> RequireRestaurant[restaurantService.getById]
    Identify -- driver --> Load[(Load order by orderId, FOR UPDATE lock)]

    RequireRestaurant --> Load

    Load --> Found{Order exists?}
    Found -- No --> Res404[404 Order not found]
    Found -- Yes --> Owner{Restaurant actor?}
    Owner -- Yes --> Owns{Order belongs to restaurant?}
    Owns -- No --> Res403b[403 Forbidden]
    Owns -- Yes --> Transition[Compute current -> requested transition]
    Owner -- No --> Transition

    Transition --> Valid{Transition defined?}
    Valid -- No --> Res409[409 Invalid status transition]
    Valid -- Yes --> ActorAllowed{Expected actor matches request?}
    ActorAllowed -- No --> Res409Actor[409 Restaurant-only / driver-only transition]
    ActorAllowed -- Yes --> Tx[Begin Database Transaction]

    subgraph Persistence [Write-Only Transaction]
        Tx --> W1[Set order status]
        W1 --> W2[Set confirmedAt when confirmed]
        W2 --> W3[Insert OrderTracking row]
        W3 --> Commit[(Commit Transaction)]
    end

    Commit --> Res200([200 OK + OrderDetailsResponse])
```
