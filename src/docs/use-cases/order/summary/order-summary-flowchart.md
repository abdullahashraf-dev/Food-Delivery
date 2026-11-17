```mermaid
flowchart TD
    Start([GET /orders/summary]) --> Auth{Valid customer Bearer token?}
    Auth -- No --> Res401[Return 401 Unauthorized]
    Auth -- Yes --> Active{Account active and phone verified?}
    Active -- No --> Res403[Return 403 Forbidden]
    Active -- Yes --> LoadCart[(Fetch cart by customerId)]

    LoadCart --> CartFound{Cart exists?}
    CartFound -- No --> Res404[Return 404 Cart not found]
    CartFound -- Yes --> HasItems{Cart has items?}
    HasItems -- No --> Res422[Return 422 Cart is empty]
    HasItems -- Yes --> BuildQuote[Map lines + subtotal + serviceFees + totalAmount]
    BuildQuote --> Res200([Return 200 OK + OrderSummaryResponseDto])
```
