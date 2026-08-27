```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: DELETE /cart/items/item123<br/>[Header: x-guest-cart-token: "uuid"]
    API->>Service: removeItem(guestToken, itemId)
    Service->>Store: getCart(guestToken)
    Store-->>Service: cartData

    alt Item not found in cart
        Service-->>API: 404 Not Found
        API-->>Client: 404 Not Found ("Item not found in cart")
    else Item exists
        Service->>Service: Filter out itemId from cart.items
        Service->>Store: setCart(guestToken, cartData, TTL=7days)
        Store-->>Service: OK
        Service-->>API: updatedCart
        API-->>Client: 200 OK { cart: updatedCart }
    end
```
