```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Repository

    Client->>API: DELETE /cart/items/:itemId<br/>[Header: x-guest-cart-token]
    API->>API: validateRequest params.itemId + headers.guestToken

    alt invalid itemId or guestToken
        API-->>Client: 400 Bad Request
    else valid input
        API->>Service: removeItem(guestToken, itemId)
        Service->>Store: getCart + getCartItem in one query
        Store-->>Service: cart + cartItem or missing

        alt cart not found
            Service-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else item not in cart
            Service-->>API: 404 Item not in cart
            API-->>Client: 404 Item not in cart
        else item exists
            Service->>Store: removeLine
            Store-->>Service: OK
            Service->>Store: findCartItems
            Store-->>Service: lines
            Service-->>API: cart + lines
            API-->>Client: 200 OK { cart }
        end
    end
```
