```mermaid
flowchart TD
    Start([GET /cart]) --> ValidateToken{Valid x-guest-cart-token?}
    ValidateToken -- No --> Res400[Return 400 Bad Request]
    ValidateToken -- Yes --> LoadCart[(Fetch cart by guestToken)]

    LoadCart --> CartFound{Cart exists?}
    CartFound -- No --> Res404[Return 404 Cart not found]
    CartFound -- Yes --> BuildResponse[Load lines + compute subtotal]
    BuildResponse --> Res200([Return 200 OK + CartResponseDto])
```
