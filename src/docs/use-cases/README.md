# Use cases

Guest cart flows for the Food Delivery API. Diagrams are Mermaid and render on GitHub, in VS Code/Cursor preview, and on any Markdown viewer with Mermaid support.

## Cart

Guest carts are keyed by `x-guest-cart-token`. A missing token creates a new guest session on add-item; other endpoints return an empty cart or operate on the existing token.

| Use case | Endpoint | Flowchart | Sequence |
|---|---|---|---|
| [Add item](#add-item) | `POST /cart/items` | [flowchart](./cart/add-item/add_item-flowchart.md) | [sequence](./cart/add-item/add_item-sequence-diagram.md) |
| [View cart](#view-cart) | `GET /cart` | [flowchart](./cart/view-cart/view-cart-flowchart.md) | [sequence](./cart/view-cart/view-cart-sequence-diagram.md) |
| [Edit item](#edit-item) | `PATCH /cart/items/:itemId` | [flowchart](./cart/edit-item/edit-item-flowchart.md) | [sequence](./cart/edit-item/edit-item-sequence-diagram.md) |
| [Delete item](#delete-item) | `DELETE /cart/items/:itemId` | [flowchart](./cart/delete-item/delete-item-flowchart.md) | [sequence](./cart/delete-item/delete-item-sequence-diagram.md) |
| [Clear cart](#clear-cart) | `DELETE /cart` | [flowchart](./cart/clear-cart/clear-cart-flowchart.md) | [sequence](./cart/clear-cart/clear-cart-sequence-diagram.md) |

---

### Add item

`POST /cart/items` — create or reuse a guest token, reject mixed-restaurant carts, then add or increment the item.

#### Flowchart

```mermaid
flowchart TD
    Start([POST /cart/items]) --> CheckToken{Header 'x-guest-cart-token' present?}
    CheckToken -- No --> GenerateUUID[Generate new guestToken UUID]
    CheckToken -- Yes --> ExtractUUID[Extract existing guestToken]
    
    GenerateUUID --> ValidateInput{Valid itemId, qty > 0, restaurantId?}
    ExtractUUID --> ValidateInput

    ValidateInput -- Invalid --> Res400[Return 400 Bad Request]
    ValidateInput -- Valid --> LoadCart[(Fetch Cart by guestToken)]

    LoadCart --> CheckRestMatch{Cart has items from different restaurant?}
    CheckRestMatch -- Yes --> Res409[Return 409 Conflict: Clear cart first]
    CheckRestMatch -- No --> CheckItemInCart{Item already exists in Cart?}

    CheckItemInCart -- Yes --> IncrQty[Increment item.quantity by qty]
    CheckItemInCart -- No --> PushItem[Append new item object to cart.items]

    IncrQty --> PersistCart[(Save Cart & Refresh TTL)]
    PushItem --> PersistCart

    PersistCart --> Res200([Return 200 OK + Updated Cart + guestToken])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: POST /cart/items { itemId, name, price, quantity, restaurantId }<br/>[Header: x-guest-cart-token: optional]
    API->>Service: addItem(guestToken, payload)
    
    alt guestToken is missing
        Service->>Service: Generate new UUID (guestToken)
    end

    Service->>Store: getCart(guestToken)
    Store-->>Service: existingCart (or empty cart)

    alt Cart has items from a different restaurant
        Service-->>API: 409 Conflict
        API-->>Client: 409 Conflict ("Cart contains items from another restaurant")
    else Valid (Same or First Restaurant)
        Service->>Service: Add item OR increment existing item quantity
        Service->>Store: setCart(guestToken, cartData, TTL=7days)
        Store-->>Service: OK
        Service-->>API: updatedCart
        API-->>Client: 200 OK { guestToken, cart: updatedCart }
    end
```

---

### View cart

`GET /cart` — return the current cart, or an empty cart when the token is missing or unknown.

#### Flowchart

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

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Store (Redis/DB)

    Client->>API: GET /cart<br/>[Header: x-guest-cart-token: "uuid"]
    API->>Service: getCart(guestToken)
    
    alt guestToken missing
        Service-->>API: { guestToken: null, items: [], subtotal: 0 }
    else guestToken provided
        Service->>Store: getCart(guestToken)
        Store-->>Service: cartData (or null)
        alt Cart is null
            Service-->>API: { guestToken, restaurantId: null, items: [], subtotal: 0 }
        else Cart exists
            Service-->>API: { guestToken, restaurantId, items, subtotal }
        end
    end

    API-->>Client: 200 OK { cart }
```

---

### Edit item

`PATCH /cart/items/:itemId` — set quantity; `quantity == 0` removes the line.

#### Flowchart

```mermaid
flowchart TD
    Start(["PATCH /cart/items/:itemId"]) --> ValidateInput{Valid quantity >= 0?}
    ValidateInput -- Invalid --> Res400[Return 400 Bad Request]
    ValidateInput -- Valid --> LoadCart[(Fetch Cart by guestToken)]

    LoadCart --> CheckItem{Item exists in cart.items?}
    CheckItem -- No --> Res404[Return 404 Item Not Found]
    CheckItem -- Yes --> CheckZero{quantity == 0?}

    CheckZero -- Yes --> FilterOut[Remove item from cart.items array]
    CheckZero -- No --> UpdateQty[Set item.quantity = new quantity]

    FilterOut --> PersistCart[(Save Cart & Refresh TTL)]
    UpdateQty --> PersistCart

    PersistCart --> Res200([Return 200 OK + Updated Cart])
```

#### Sequence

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

---

### Delete item

`DELETE /cart/items/:itemId` — remove one line from the cart.

#### Flowchart

```mermaid
flowchart TD
    Start(["DELETE /cart/items/:itemId"]) --> LoadCart[(Fetch Cart by guestToken)]
    LoadCart --> CheckItem{Item exists in cart.items?}
    CheckItem -- No --> Res404[Return 404 Item Not Found]
    CheckItem -- Yes --> RemoveItem[Filter out itemId from cart.items]

    RemoveItem --> PersistCart[(Save Cart & Refresh TTL)]
    PersistCart --> Res200([Return 200 OK + Updated Cart])
```

#### Sequence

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

---

### Clear cart

`DELETE /cart` — empty items and drop the restaurant lock, keeping the guest token.

#### Flowchart

```mermaid
flowchart TD
    Start([DELETE /cart]) --> LoadCart[(Fetch Cart by guestToken)]
    LoadCart --> ResetState["Set cart.items = empty array & cart.restaurantId = null"]
    ResetState --> PersistCart[(Save Cart & Refresh TTL)]
    PersistCart --> Res200([Return 200 OK: Cart Cleared])
```

#### Sequence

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
