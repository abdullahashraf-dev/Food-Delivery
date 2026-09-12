```mermaid
flowchart TD
    Start([GET /orders/summary]) --> ValidateToken{Valid x-guest-cart-token?}
    ValidateToken -- No --> Res400[Return 400 Bad Request]
    ValidateToken -- Yes --> LoadCart[(Fetch cart by guestToken)]

    LoadCart --> CartFound{Cart exists?}
    CartFound -- No --> Res404[Return 404 Cart not found]
    CartFound -- Yes --> HasItems{Cart has items?}
    HasItems -- No --> Res422[Return 422 Cart is empty]
    HasItems -- Yes --> BuildQuote[Map lines + subtotal + serviceFees + totalAmount]
    BuildQuote --> Res200([Return 200 OK + OrderSummaryResponseDto])
```
