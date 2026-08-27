```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: PATCH /cart/items/item123 { quantity: 3 }<br/>[Header: x-guest-cart-token: "uuid"]
    API->>Service: updateItemQuantity(guestToken, itemId, quantity)
    Service->>Store: getCart(guestToken)
    Store-->>Service: cartData

    alt Item does not exist in cart
        Service-->>API: 404 Not Found
        API-->>Client: 404 Not Found ("Item not in cart")
    else Quantity == 0
        Service->>Service: Filter out item from cart.items
        Service->>Store: setCart(guestToken, cartData, TTL=7days)
        Store-->>Service: OK
        Service-->>API: updatedCart
        API-->>Client: 200 OK { cart: updatedCart }
    else Quantity > 0
        Service->>Service: Update item quantity in array
        Service->>Store: setCart(guestToken, cartData, TTL=7days)
        Store-->>Service: OK
        Service-->>API: updatedCart
        API-->>Client: 200 OK { cart: updatedCart }
    end
```
