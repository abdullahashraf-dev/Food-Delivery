```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: DELETE /cart<br/>[Header: x-guest-cart-token: "uuid"]
    API->>Service: clearCart(guestToken)
    Service->>Store: getCart(guestToken)
    Store-->>Service: cartData

    Service->>Service: Reset cartData.items = [] and cartData.restaurantId = null
    Service->>Store: setCart(guestToken, cartData, TTL=7days)
    Store-->>Service: OK
    Service-->>API: { items: [], subtotal: 0 }
    API-->>Client: 200 OK { message: "Cart cleared successfully", cart: { items: [], subtotal: 0 } }
```
