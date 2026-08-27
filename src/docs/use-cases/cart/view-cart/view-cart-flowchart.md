```mermaid
flowchart TD
    Start([GET /cart]) --> CheckToken{Header 'x-guest-cart-token' present?}
    CheckToken -- No --> EmptyCart[Return default empty cart response]
    CheckToken -- Yes --> LoadCart[(Fetch Cart by guestToken)]

    LoadCart --> CartFound{Cart exists in store?}
    CartFound -- No --> EmptyCart
    CartFound -- Yes --> ComputeTotals[Compute estimated subtotal]

    ComputeTotals --> Res200([Return 200 OK + Cart Breakdown])
    EmptyCart --> Res200
```
