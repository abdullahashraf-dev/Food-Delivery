```mermaid
flowchart TD
    Start([GET /customers/orders/:orderId/track]) --> Header{Valid x-customer-id header?}
    Header -- No --> Res401[401 Unauthorized]
    Header -- Yes --> Validate{Valid orderId param?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> Active{Customer account active?}
    Active -- No --> Res403[403 Forbidden: account deactivated]
    Active -- Yes --> Load[(Load order by orderId + customerId)]
    Load --> Found{Order found and owned by customer?}
    Found -- No --> Res404[404 Order not found]
    Found -- Yes --> Map[toTrackOrderStatus: orderId, status, paymentStatus, updatedAt]
    Map --> Res200([200 OK + TrackOrderStatusResponseDto])
```
