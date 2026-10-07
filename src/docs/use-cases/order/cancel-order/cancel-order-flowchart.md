```mermaid
flowchart TD
    Start([PATCH /orders/:orderId/cancel]) --> Actor{Exactly one of x-customer-id or x-restaurant-id?}
    Actor -- No --> Res400_401[400 Bad Request / 401 Unauthorized]
    Actor -- Yes --> Validate{Valid orderId and body?}

    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> Identify{Actor type?}

    Identify -- customer --> RequireCustomer[requireActiveCustomer]
    Identify -- restaurant --> RequireRestaurant[restaurantService.getById]

    RequireCustomer --> Load[(Load order by orderId, FOR UPDATE lock)]
    RequireRestaurant --> Load

    Load --> Found{Order exists?}
    Found -- No --> Res404[404 Order not found]
    Found -- Yes --> Owner{Order belongs to actor?}
    Owner -- No --> Res403[403 Forbidden]
    Owner -- Yes --> Status{Status cancelable?}

    Status -- customer: not pending --> Res409[409 Order cannot be canceled]
    Status -- restaurant: not pending/confirmed --> Res409
    Status -- Yes --> Tx[Begin Database Transaction]

    subgraph Persistence [Write-Only Transaction]
        Tx --> W1[Set order status canceled, cancelledAt, cancellationInfo]
        W1 --> W2[Insert OrderTracking canceled]
        W2 --> W3[Cancel pending payment transaction]
        W3 --> Commit[(Commit Transaction)]
    end

    Commit --> Res200([200 OK + OrderDetailsResponse])
```
