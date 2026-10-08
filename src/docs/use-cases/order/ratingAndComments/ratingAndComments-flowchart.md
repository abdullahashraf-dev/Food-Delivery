```mermaid
flowchart TD
    Start([POST /customers/ratingAndComments]) --> Auth{Valid x-customer-id header?}
    Auth -- No --> Res401[401 Unauthorized]
    Auth -- Yes --> Validate{Valid body: orderId, rating 1-5, comment?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer[(Load active customer)]
    LoadCustomer --> Active{Customer exists and active?}
    Active -- No --> Res401Or403[401 Unauthorized / 403 Deactivated]
    Active -- Yes --> LoadOrder[(Load order by orderId and customerId)]
    LoadOrder --> Owned{Order exists and belongs to customer?}
    Owned -- No --> Res404[404 Order not found]
    Owned -- Yes --> Delivered{order.status == delivered?}
    Delivered -- No --> Res409[409 Order is not delivered yet]
    Delivered -- Yes --> Existing{Existing rating for order?}
    Existing -- No --> Insert[(Insert rating/comment with userId, restaurantId, orderId)]
    Existing -- Yes --> Update[(Update rating and comment if provided)]
    Insert --> Res200Create([200 OK created=true])
    Update --> Res200Update([200 OK created=false])
```
