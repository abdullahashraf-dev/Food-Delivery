# Use cases

Guest cart, checkout, order, and restaurant order history flows for the Food Delivery API. Diagrams are Mermaid and render on GitHub, in VS Code/Cursor preview, and on any Markdown viewer with Mermaid support.

## Cart

Guest carts are keyed by `x-guest-cart-token`. A missing token creates a new guest session on add-item. View cart and delete item require a valid token; a missing cart or item returns 404.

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

`GET /cart` — return the guest cart; **400** if the token is missing or invalid, **404** if no cart exists for that token.

#### Flowchart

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

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Cart Controller
    participant Service as Cart Service
    participant Store as Cart Repository

    Client->>API: GET /cart<br/>[Header: x-guest-cart-token]
    API->>API: validateRequest guestToken middleware

    alt guestToken missing or invalid
        API-->>Client: 400 Bad Request
    else guestToken valid
        API->>Service: viewCart(guestToken)
        Service->>Store: findByGuestToken(guestToken)
        Store-->>Service: cart or null

        alt cart is null
            Service-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else cart exists
            Service->>Store: findCartItems(cartId)
            Store-->>Service: lines
            Service-->>API: cart + lines
            API-->>Client: 200 OK { cart }
        end
    end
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
    Start(["DELETE /cart/items/:itemId"]) --> ValidateInput{Valid guestToken + itemId?}
    ValidateInput -- No --> Res400[Return 400 Bad Request]
    ValidateInput -- Yes --> LoadCartItem[(One query: cart by token + line by itemId)]

    LoadCartItem --> CartFound{Cart exists for this token?}
    CartFound -- No --> Res404Cart[Return 404 Cart not found]
    CartFound -- Yes --> ItemFound{Item in this cart?}
    ItemFound -- No --> Res404Item[Return 404 Item not in cart]
    ItemFound -- Yes --> RemoveLine[removeLine]
    RemoveLine --> BuildResponse[buildCartResponse]
    BuildResponse --> Res200([Return 200 OK + Updated Cart])
```

#### Sequence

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

---

## Order

Guest checkout uses `x-guest-cart-token` for the order summary quote. Place order and order details use `x-customer-id`. Place order loads the cart by `customerId`, not `x-guest-cart-token`. Order details returns one order that belongs to that customer.

Order summary is a read-only checkout quote from the guest cart. It does not create an `order` row. A missing token is **400**, a missing cart is **404**, and an empty cart is **422**.

Restaurant order history lists persisted orders for one restaurant. An unknown restaurant is **404**. An empty history is **200** with `orders: []`.

| Use case | Endpoint | Flowchart | Sequence |
|---|---|---|---|
| [Order summary](#order-summary) | `GET /orders/summary` | [flowchart](./order/summary/order-summary-flowchart.md) | [sequence](./order/summary/order-summary-sequence-diagram.md) |
| [Place order](#place-order) | `POST /orders` | [flowchart](./order/place-order/place-order-flowchart.md) | [sequence](./order/place-order/place-order-sequence-diagram.md) |
| [Order details](#order-details) | `GET /orders/:orderId` | [flowchart](./order/order-details/order-details-flowchart.md) | [sequence](./order/order-details/order-details-sequence-diagram.md) |
| [Restaurant order history](#restaurant-order-history) | `GET /restaurants/:restaurantId/orders` | [flowchart](./order/restaurant-history/restaurant-order-history-flowchart.md) | [sequence](./order/restaurant-history/restaurant-order-history-sequence-diagram.md) |

---

### Order summary

`GET /orders/summary` — quote the guest cart with subtotal, service fees, and total. **Does not persist an order.** A missing token is **400**, a missing cart is **404**, and an empty cart is **422**.

#### Flowchart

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

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest User
    participant API as Order Controller
    participant Orders as Order Service
    participant Cart as Cart Service
    participant Store as Cart Repository

    Client->>API: GET /orders/summary<br/>[Header: x-guest-cart-token]
    API->>API: validateRequest guestToken middleware

    alt guestToken missing or invalid
        API-->>Client: 400 Bad Request
    else guestToken valid
        API->>Orders: getSummary(guestToken)
        Orders->>Cart: viewCart(guestToken)
        Cart->>Store: findByGuestToken(guestToken)
        Store-->>Cart: cart or null

        alt cart is null
            Cart-->>Orders: 404 Cart not found
            Orders-->>API: 404 Cart not found
            API-->>Client: 404 Cart not found
        else cart exists
            Cart->>Store: findCartItems(cartId)
            Store-->>Cart: lines
            Cart-->>Orders: cart + lines

            alt lines are empty
                Orders-->>API: 422 Cart is empty
                API-->>Client: 422 Cart is empty
            else cart has items
                Orders-->>API: cart + lines
                API-->>Client: 200 OK { restaurantId, items, subtotal, serviceFees, totalAmount }
            end
        end
    end
```

---

### Place order

`POST /orders` — authenticate the customer, load their cart, reject mixed-restaurant or inactive-restaurant carts and unavailable items, validate address, then persist the order and clear cart lines in one transaction.

#### Flowchart

```mermaid
flowchart TD
    A[Customer submits order] --> B{User authenticated?}

    B -- No --> C[Return authentication error]
    B -- Yes --> D[Load cart]

    D --> E{Cart has items?}
    E -- No --> F[Return empty cart error]
    E -- Yes --> G{Items belong to same restaurant?}

    G -- No --> H[Return restaurant validation error]
    G -- Yes --> RA{Restaurant is active?}

    RA -- No --> RB[Return restaurant not found error]
    RA -- Yes --> I[Validate item availability]

    I --> J{All items available?}
    J -- No --> K[Return unavailable item error]
    J -- Yes --> L[Validate delivery address]

    L --> M{Address valid?}
    M -- No --> N[Return address error]
    M -- Yes --> O[Begin database transaction]

    O --> P[Calculate order totals]
    P --> Q[Create order with initial status]
    Q --> R[Create order item snapshots]
    R --> S[Create initial OrderTracking record]
    S --> T[Create order Transaction record]
    T --> U[Clear or convert cart]
    U --> V[Commit database transaction]

    V --> W[Return order details]
```

#### Sequence

```mermaid
sequenceDiagram
    actor Customer
    participant API as Order API
    participant Cart as Cart Service
    participant DB as Database

    Customer->>API: Submit order request

    API->>API: Validate authentication

    alt User is not authenticated
        API-->>Customer: Return authentication error
    else User is authenticated
        API->>Cart: Load customer's cart
        Cart-->>API: Return cart items

        alt Cart is empty
            API-->>Customer: Return empty cart error
        else Cart contains items
            API->>API: Validate items belong to one restaurant

            alt Items belong to different restaurants
                API-->>Customer: Return restaurant validation error
            else Items belong to same restaurant
                API->>API: Validate restaurant is active

                alt Restaurant is missing or inactive
                    API-->>Customer: Return restaurant not found error
                else Restaurant is active
                    API->>API: Validate item availability

                    alt One or more items unavailable
                        API-->>Customer: Return unavailable item error
                    else All items available
                        API->>API: Validate delivery address

                        alt Address is invalid
                            API-->>Customer: Return address error
                        else Address is valid
                            API->>DB: BEGIN TRANSACTION

                            API->>DB: Calculate order totals
                            API->>DB: Create Order with initial status
                            API->>DB: Create OrderItem records with snapshots
                            API->>DB: Create initial OrderTracking record
                            API->>DB: Create order Transaction record
                            API->>DB: Clear or convert cart

                            API->>DB: COMMIT TRANSACTION

                            DB-->>API: Transaction committed
                            API-->>Customer: Return order details
                        end
                    end
                end
            end
        end
    end
```

---

### Order details

`GET /orders/:orderId` — authenticate the customer, load the order by order id and customer id, return not found if it is missing or belongs to another customer, then map and return order details.

#### Flowchart

```mermaid
flowchart TD
    A[Customer requests order details] --> B{User authenticated?}

    B -- No --> C[Return authentication error]
    B -- Yes --> D[Read order ID from request]

    D --> E[Load order by order ID and customer ID]

    E --> F{Order exists and belongs to customer?}
    F -- No --> G[Return order not found error]
    F -- Yes --> H[Load complete order details]

    H --> I[Build order details response]
    I --> J[Return order details]
```

#### Sequence

```mermaid
sequenceDiagram
    actor Customer
    participant API as Order API
    participant DB as Database

    Customer->>API: GET /orders/{orderId}

    API->>API: Validate authentication

    alt User is not authenticated
        API-->>Customer: Return authentication error
    else User is authenticated
        API->>DB: Load complete order by orderId and customerId

        alt Order does not exist or belongs to another user
            DB-->>API: No order found
            API-->>Customer: Return order not found error
        else Order found
            DB-->>API: Return complete order details
            API->>API: Build order details DTO
            API-->>Customer: Return order details
        end
    end
```

---

### Restaurant order history

`GET /restaurants/:restaurantId/orders` — paginated orders for one restaurant, newest first. Optional `status`, `page`, and `limit`. Unknown restaurant is **404**. Empty history is **200** with `orders: []`.

#### Flowchart

```mermaid
flowchart TD
    Start(["GET /restaurants/:restaurantId/orders"]) --> Validate{Valid restaurantId and query?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadRestaurant[(Load restaurant)]
    LoadRestaurant --> Exists{Restaurant exists?}
    Exists -- No --> Res404[404 Restaurant not found]
    Exists -- Yes --> LoadOrders[(Orders by restaurantId newest first)]
    LoadOrders --> Res200(["200 paginated history"])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant Client
    participant API as Restaurant Controller
    participant Orders as Order Service
    participant Restaurants as Restaurant Repository
    participant Store as Order Repository

    Client->>API: GET /restaurants/:restaurantId/orders?status&page&limit
    API->>API: validateRequest params + query

    alt invalid restaurantId or query
        API-->>Client: 400 Bad Request
    else valid input
        API->>Orders: listForRestaurant(restaurantId, query)
        Orders->>Restaurants: findById(restaurantId)
        Restaurants-->>Orders: restaurant or null

        alt restaurant is null
            Orders-->>API: 404 Restaurant not found
            API-->>Client: 404 Restaurant not found
        else restaurant exists
            Orders->>Store: findByRestaurantId(restaurantId, status, page, limit)
            Store-->>Orders: rows + total
            Orders-->>API: paginated history
            API-->>Client: 200 OK { restaurantId, orders, page, limit, total }
        end
    end
```
