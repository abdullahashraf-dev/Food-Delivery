# Use cases

Guest cart, checkout, order, restaurant order history, payment method, and address flows for the Food Delivery API. Diagrams are Mermaid and render on GitHub, in VS Code/Cursor preview, and on any Markdown viewer with Mermaid support.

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

Guest checkout uses `x-guest-cart-token` for the order summary quote. Place order, order details, and customer order history use `x-customer-id`. Place order loads the cart by `customerId`, not `x-guest-cart-token`. Order details returns one order that belongs to that customer. Customer order history returns a paginated list of past orders for that customer.

Order summary is a read-only checkout quote from the guest cart. It does not create an `order` row. A missing token is **400**, a missing cart is **404**, and an empty cart is **422**.

Restaurant order history lists persisted orders for one restaurant. An unknown restaurant is **404**. An empty history is **200** with `orders: []`.

Customer order history lists persisted orders for the authenticated customer. An unauthenticated customer is **401**. An empty history is **200** with `orders: []`.

Cancel order lets a customer or a restaurant cancel an order. Exactly one of `x-customer-id` or `x-restaurant-id` is required. A customer can cancel only `pending` orders; a restaurant can cancel `pending` and `confirmed` orders. Otherwise the order is **404** when missing, **403** when it belongs to another actor, and **409** when the status is not cancelable. Cancellation runs in one transaction: the order is marked `canceled` with `cancelledAt` and `cancellationInfo`, an `OrderTracking` row is added, and any pending payment transaction is canceled.

| Use case | Endpoint | Flowchart | Sequence |
|---|---|---|---|
| [Order summary](#order-summary) | `GET /orders/summary` | [flowchart](./order/summary/order-summary-flowchart.md) | [sequence](./order/summary/order-summary-sequence-diagram.md) |
| [Place order](#place-order) | `POST /orders` | [flowchart](./order/place-order/place-order-flowchart.md) | [sequence](./order/place-order/place-order-sequence-diagram.md) |
| [Order details](#order-details) | `GET /orders/:orderId` | [flowchart](./order/order-details/order-details-flowchart.md) | [sequence](./order/order-details/order-details-sequence-diagram.md) |
| [Restaurant order history](#restaurant-order-history) | `GET /restaurants/:restaurantId/orders` | [flowchart](./order/restaurant-history/restaurant-order-history-flowchart.md) | [sequence](./order/restaurant-history/restaurant-order-history-sequence-diagram.md) |
| [Customer order history](#customer-order-history) | `GET /customers/orders` | [flowchart](./order/customer-history/customer-order-history-flowchart.md) | [sequence](./order/customer-history/customer-order-history-sequence-diagram.md) |
| [Cancel order](#cancel-order) | `PATCH /orders/:orderId/cancel` | [flowchart](./order/cancel-order/cancel-order-flowchart.md) | [sequence](./order/cancel-order/cancel-order-sequence-diagram.md) |
| [Update order status](#update-order-status) | `PATCH /orders/:orderId/status` | [flowchart](./order/update-orderStatus/update-order-status-flowchart.md) | [sequence](./order/update-orderStatus/update-order-status-sequence-diagram.md) |
| [Rating and comments](#rating-and-comments) | `POST /customers/ratingAndComments` | [flowchart](./order/ratingAndComments/ratingAndComments-flowchart.md) | [sequence](./order/ratingAndComments/ratingAndComments-sequence-diagram.md) |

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

`POST /orders` — validate customer identity and payload, run the Place Order Chain of Responsibility (CartHandler, RestaurantHandler, AddressHandler, PaymentMethodHandler, OrderCalculationHandler), then persist order, items, tracking, payment transaction, and clear cart lines inside an atomic write transaction.

#### Flowchart

```mermaid
flowchart TD
    A[Customer submits order POST /orders] --> B{Valid x-customer-id header?}

    B -- No --> C[Return 401 Unauthorized]
    B -- Yes --> D{Valid request body?}

    D -- No --> E[Return 400 Bad Request]
    D -- Yes --> F[Build & execute Place Order Chain]

    subgraph COR [Chain of Responsibility]
        F --> H1[1. CartHandler: Load customer cart]
        H1 --> H1_Check{Cart exists and has items?}
        H1_Check -- No --> H1_Err[Return 400 Empty cart]
        H1_Check -- Yes --> H1_Avail{All items available?}
        H1_Avail -- No --> H1_AvailErr[Return 400 Items unavailable]
        H1_Avail -- Yes --> H2[2. RestaurantHandler: Validate restaurant]

        H2 --> H2_Check{Restaurant exists and active?}
        H2_Check -- No --> H2_Err[Return 404 Restaurant not found]
        H2_Check -- Yes --> H3[3. AddressHandler: Validate address]

        H3 --> H3_Check{Customer address exists?}
        H3_Check -- No --> H3_Err[Return 404 Address not found]
        H3_Check -- Yes --> H4[4. PaymentMethodHandler: Validate payment method]

        H4 --> H4_Check{Payment method exists and active?}
        H4_Check -- No --> H4_Err[Return 404 Payment method not found]
        H4_Check -- Yes --> H5[5. OrderCalculationHandler: Calculate totals & item snapshots]
    end

    H5 --> TX[Begin Database Transaction]

    subgraph Persistence [Write-Only Transaction]
        TX --> W1[Insert Order with PENDING status & address snapshot]
        W1 --> W2[Insert Order Items snapshot records]
        W2 --> W3[Insert initial OrderTracking record PENDING]
        W3 --> W4[Insert Payment Transaction PENDING with idempotency key]
        W4 --> W5[Clear cart lines]
        W5 --> W6[Commit Database Transaction]
    end

    W6 --> Res[Return 201 Created + OrderDetailsResponse]
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant API as Order API (Controller)
    participant Orders as Order Service
    participant Chain as Place Order Chain (CoR)
    participant Cart as Cart Service
    participant Rest as Restaurant Service
    participant Addr as Address Service
    participant Pay as Payment Method Service
    participant DB as Database

    Customer->>API: POST /orders { addressId, paymentMethodId }<br/>[Header: x-customer-id]

    API->>API: Validate x-customer-id & request body

    alt Missing/invalid customer header
        API-->>Customer: 401 Unauthorized
    else Invalid request payload
        API-->>Customer: 400 Bad Request
    else Valid request
        API->>Orders: placeOrder(customerId, input)
        Orders->>Chain: buildPlaceOrderChain().handle(ctx)

        Note over Chain,Cart: 1. CartHandler
        Chain->>Cart: getCartWithItemsByCustomerId(customerId)
        Cart-->>Chain: cartWithItems (cart, items)

        alt Cart is missing or empty
            Chain-->>API: 400 Bad Request (EMPTY_CART)
            API-->>Customer: 400 Bad Request
        else Any item unavailable
            Chain-->>API: 400 Bad Request (ITEMS_UNAVAILABLE)
            API-->>Customer: 400 Bad Request
        else Cart items valid
            Note over Chain,Rest: 2. RestaurantHandler
            Chain->>Rest: getActiveRestaurantById(restaurantId)
            Rest-->>Chain: restaurant

            alt Restaurant not found or inactive
                Chain-->>API: 404 Not Found (RESTAURANT_NOT_FOUND)
                API-->>Customer: 404 Not Found
            else Restaurant is active
                Note over Chain,Addr: 3. AddressHandler
                Chain->>Addr: getCustomerAddressById(customerId, addressId)
                Addr-->>Chain: address

                alt Address not found for customer
                    Chain-->>API: 404 Not Found (ADDRESS_NOT_FOUND)
                    API-->>Customer: 404 Not Found
                else Address is valid
                    Note over Chain,Pay: 4. PaymentMethodHandler
                    Chain->>Pay: getActiveById(paymentMethodId)
                    Pay-->>Chain: paymentMethod

                    alt Payment method not found or inactive
                        Chain-->>API: 404 Not Found (PAYMENT_METHOD_NOT_FOUND)
                        API-->>Customer: 404 Not Found
                    else Payment method is active
                        Note over Chain: 5. OrderCalculationHandler
                        Chain->>Chain: Compute serviceFees & totalAmount
                        Chain->>Chain: Build order item snapshot data
                        Chain-->>Orders: Populated PlaceOrderContext

                        Note over Orders,DB: Write-Only Database Transaction
                        Orders->>DB: BEGIN TRANSACTION (runInTransaction)
                        Orders->>DB: insertOrder(PENDING, addressSnapshot, totalAmount)
                        DB-->>Orders: order (orderId)
                        Orders->>DB: insertOrderItems(orderId, orderItems)
                        Orders->>DB: insertTrackingOrder(orderId, PENDING)
                        Orders->>DB: insertPaymentTransaction(customerId, amount, idempotencyKey, PENDING)
                        Orders->>Cart: clearCartLines(cartId, manager)
                        Cart->>DB: delete cart items
                        Orders->>DB: COMMIT TRANSACTION
                        DB-->>Orders: Transaction committed

                        Orders-->>API: { order, items }
                        API-->>Customer: 201 Created (OrderDetailsResponseDto)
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

---

### Customer order history

`GET /customers/orders` — authenticate the customer via `x-customer-id`, validate query parameters (`status`, `page`, `limit`), fetch paginated orders newest first, and return paginated order history with item counts. An unauthenticated customer is **401**. An empty history is **200** with `orders: []`.

#### Flowchart

```mermaid
flowchart TD
    Start(["GET /customers/orders?status&page&limit"]) --> CheckAuth{Valid x-customer-id header?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> ValidateQuery{Valid query params: status, page, limit?}

    ValidateQuery -- No --> Res400[400 Bad Request]
    ValidateQuery -- Yes --> LoadCustomer[(Load customer by customerId)]

    LoadCustomer --> CustomerExists{Customer exists?}
    CustomerExists -- No --> Res401Customer[401 Unauthorized: Customer not found]
    CustomerExists -- Yes --> LoadOrders[(Query orders by customerId newest first with pagination)]

    LoadOrders --> OrdersFound{Has orders?}
    OrdersFound -- No --> Res200Empty(["200 OK with empty orders list [] & total: 0"])
    OrdersFound -- Yes --> MapHistory[Map orders with item counts & snapshots]
    MapHistory --> Res200(["200 OK with paginated order history"])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Customers as Customer Service
    participant Orders as Order Service
    participant Store as Order Repository

    Client->>API: GET /customers/orders?status&page&limit<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader middleware

    alt x-customer-id header missing or invalid
        API-->>Client: 401 Unauthorized
    else valid customer header
        API->>API: validateRequest query (status, page, limit)

        alt invalid query params
            API-->>Client: 400 Bad Request
        else valid query
            API->>Customers: listOrders(customerId, query)
            Customers->>Customers: getCustomerById(customerId)

            alt customer not found
                Customers-->>API: 401 Unauthorized
                API-->>Client: 401 Unauthorized
            else customer exists
                Customers->>Orders: listForCustomer(customerId, query)
                Orders->>Store: findByCustomerId(customerId, status, skip, take)
                Store-->>Orders: { rows, total }
                Orders-->>Customers: { customerId, orders, page, limit, total }
                Customers-->>API: paginated history
                API-->>Client: 200 OK { customerId, orders, page, limit, total }
            end
        end
    end
```

---

### Cancel order

`PATCH /orders/:orderId/cancel` — exactly one of `x-customer-id` or `x-restaurant-id` is required. Customers cancel `pending` orders only; restaurants cancel `pending` and `confirmed` orders. Unknown order is **404**, wrong owner **403**, non-cancelable status **409**, both headers **400**. Order status, tracking row, and pending payment transaction are updated in one transaction.

#### Flowchart

```mermaid
flowchart TD
    Start([PATCH /orders/:orderId/cancel]) --> Actor{Exactly one of x-customer-id or x-restaurant-id?}
    Actor -- No --> Res400_401[400 Bad Request / 401 Unauthorized]
    Actor -- Yes --> Validate{Valid orderId and body?}

    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> Identify{Actor type?}

    Identify -- customer --> RequireCustomer[requireActiveCustomer]
    Identify -- restaurant --> RequireRestaurant[restaurantService.getById]

    RequireCustomer --> Load[(Load order by orderId, FOR UPDATE lock)]
    RequireRestaurant --> Load

    Load --> Found{Order exists?}
    Found -- No --> Res404[404 Order not found]
    Found -- Yes --> Owner{Order belongs to actor?}
    Owner -- No --> Res403[403 Forbidden]
    Owner -- Yes --> Status{Status cancelable?}

    Status -- customer: not pending --> Res409[409 Order cannot be canceled]
    Status -- restaurant: not pending/confirmed --> Res409
    Status -- Yes --> Tx[Begin Database Transaction]

    subgraph Persistence [Write-Only Transaction]
        Tx --> W1[Set order status canceled, cancelledAt, cancellationInfo]
        W1 --> W2[Insert OrderTracking canceled]
        W2 --> W3[Cancel pending payment transaction]
        W3 --> Commit[(Commit Transaction)]
    end

    Commit --> Res200([200 OK + OrderDetailsResponse])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer or Restaurant
    participant API as Order Controller
    participant Orders as Order Service
    participant Rest as Restaurant Service
    participant DB as Database

    Client->>API: PATCH /orders/{orderId}/cancel { reason? }<br/>[Header: x-customer-id OR x-restaurant-id]

    API->>API: requireOrderActor (exactly one valid header)

    alt Missing or invalid actor header
        API-->>Client: 401 Unauthorized
    else Both headers provided
        API-->>Client: 400 Bad Request
    else Invalid orderId or body
        API-->>Client: 400 Bad Request
    else Valid request
        API->>Orders: cancelOrder(actor, orderId, reason)

        alt Actor is customer
            Orders->>Orders: requireActiveCustomer(customerId)
        else Actor is restaurant
            Orders->>Rest: getById(restaurantId)
            Rest-->>Orders: restaurant or 404
        end

        Orders->>DB: BEGIN TRANSACTION (runInTransaction)
        Orders->>DB: getOrderByIdForUpdate(orderId)

        alt Order not found
            DB-->>Orders: null
            Orders-->>API: 404 Order not found
            API-->>Client: 404 Not Found
        else Order belongs to another actor
            Orders-->>API: 403 Forbidden
            API-->>Client: 403 Forbidden
        else Status not cancelable for actor
            Orders-->>API: 409 Conflict (NOT_CANCELABLE)
            API-->>Client: 409 Conflict
        else Cancelable
            Orders->>DB: markOrderCanceled (status canceled, cancelledAt, cancellationInfo)
            Orders->>DB: insertTrackingOrder(orderId, canceled)
            Orders->>DB: cancelPendingTransactions(orderId)
            Orders->>DB: getOrderItems(orderId)
            Orders->>DB: COMMIT TRANSACTION
            DB-->>Orders: Transaction committed

            Orders-->>API: order
            API-->>Client: 200 OK (OrderDetailsResponseDto)
        end
    end
```

---

### Update order status

`PATCH /orders/:orderId/status` — role-based delivery flow. Restaurants move `pending -> confirmed -> preparing -> onTheWay`; delivery drivers move `onTheWay -> delivered`. Provide exactly one of `x-restaurant-id` or `x-driver-id`. Customers cannot update status. Unknown order is **404**, wrong restaurant **403**, invalid transition or wrong actor **409**, missing/invalid actor **401**, ambiguous actor **400**.

#### Flowchart

```mermaid
flowchart TD
    Start([PATCH /orders/:orderId/status]) --> Actor{Exactly one of x-restaurant-id or x-driver-id?}
    Actor -- No --> Res400_401[400 Bad Request / 401 Unauthorized]
    Actor -- Customer header present --> Res403[403 Forbidden]
    Actor -- Yes --> Validate{Valid orderId and status?}

    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> Load[(Load order by orderId, FOR UPDATE lock)]
    Load --> Found{Order exists?}
    Found -- No --> Res404[404 Order not found]
    Found -- Yes --> Transition{Defined transition?}
    Transition -- No --> Res409[409 Invalid transition]
    Transition -- Yes --> Allowed{Requested actor allowed?}
    Allowed -- No --> Res409Actor[409 Wrong actor for transition]
    Allowed -- Yes --> Tx[Begin Transaction]
    Tx --> W1[Update order status]
    W1 --> W2[Set confirmedAt if confirmed]
    W2 --> W3[Insert OrderTracking]
    W3 --> Commit[(Commit Transaction)]
    Commit --> Res200([200 OK + OrderDetailsResponse])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Restaurant or Driver
    participant API as Order Controller
    participant Orders as Order Service
    participant Rest as Restaurant Service
    participant DB as Database

    Client->>API: PATCH /orders/{orderId}/status { status }
    API->>API: requireOrderStatusActor
    API->>Orders: updateOrderStatus(actor, orderId, status)
    Orders->>Rest: getById(restaurantId) if restaurant actor
    Orders->>DB: BEGIN TRANSACTION
    Orders->>DB: getOrderByIdForUpdate(orderId)
    Orders->>DB: updateOrderStatus(status)
    Orders->>DB: insertTrackingOrder(orderId, status)
    Orders->>DB: COMMIT TRANSACTION
    Orders-->>API: order
    API-->>Client: 200 OK
```

---

### Rating and comments

`POST /customers/ratingAndComments` — create or update a rating/comment for a delivered order owned by the authenticated customer. The customer must be active; the order must be delivered. Rating is an integer from 1 to 5. Comment is optional. Re-submitting for the same order updates the existing rating/comment instead of creating a duplicate.

#### Flowchart

```mermaid
flowchart TD
    Start([POST /customers/ratingAndComments]) --> Auth{Valid x-customer-id?}
    Auth -- No --> Res401[401 Unauthorized]
    Auth -- Yes --> Validate{Valid body?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadOrder[(Load order by orderId and customerId)]
    LoadOrder --> Owned{Exists and owned?}
    Owned -- No --> Res404[404 Order not found]
    Owned -- Yes --> Delivered{Delivered?}
    Delivered -- No --> Res409[409 Order is not delivered yet]
    Delivered -- Yes --> Existing{Existing rating?}
    Existing -- No --> Insert[(Insert rating/comment)]
    Existing -- Yes --> Update[(Update rating/comment)]
    Insert --> Res200([200 OK created=true])
    Update --> Res200b([200 OK created=false])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Customers as Customer Service
    participant Ratings as Rating Service
    participant Orders as Order Service
    participant Store as Rating Repository

    Client->>API: POST /customers/ratingAndComments
    API->>API: requireCustomerHeader + validateRequest
    API->>Customers: ratingAndComments(customerId, body)
    Customers->>Ratings: ratingAndComments(customerId, input)
    Ratings->>Orders: getOrderDetails(customerId, orderId)
    Orders-->>Ratings: order or 404
    Ratings->>Orders: assert status == delivered
    Ratings->>Store: findByOrderId(orderId)
    Store-->>Ratings: existing or null
    alt no existing rating
        Ratings->>Store: create(...)
        Store-->>Ratings: rating
    else existing rating
        Ratings->>Store: update(...)
        Store-->>Ratings: updated rating
    end
    Ratings-->>API: rating payload
    API-->>Client: 200 OK
```

---

## Payment method

The customer opens Payment Settings, views available payment methods, then sets one as the default. List uses `GET /payment-methods`. Set default uses `PUT /customers/preferred-payment-method`.

| Use case | Endpoint | Flowchart | Sequence |
|---|---|---|---|
| [List payment methods for customer](#list-payment-methods-for-customer) | `GET /payment-methods` | [flowchart](./payment-method/list-for-customer/list-payment-methods-for-customer-flowchart.md) | [sequence](./payment-method/list-for-customer/list-payment-methods-for-customer-sequence-diagram.md) |
| [Add customer preferred method](#add-customer-preferred-method) | `PUT /customers/preferred-payment-method` | [flowchart](./payment-method/add-customer-prefered-method/add-customer-prefered-method-flowchart%20copy.md) | [sequence](./payment-method/add-customer-prefered-method/add-customer-prefered-method-sequence-diagram.md) |

---

### List payment methods for customer

`GET /payment-methods` — the customer opens Payment Settings and the app requests available payment methods. Requires `x-customer-id`. Returns display fields plus `isPreferred`. Does not return `config`.

#### Flowchart

```mermaid
flowchart TD
    Start(["GET /payment-methods"]) --> CheckAuth{Valid x-customer-id header?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> LoadMethods["Load active methods left-joined to preferred for this customer"]
    LoadMethods --> Res200(["200 OK with customerId and paymentMethods"])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant System

    Customer->>App: Opens Payment Settings
    App->>System: Request available payment methods
    System-->>App: Return list of methods
    App-->>Customer: Display payment methods
```

---

### Add customer preferred method

`PUT /customers/preferred-payment-method` — the customer selects a method and clicks Set as Default. The system validates the method is active, then creates the preferred method, leaves it unchanged if it is already the same, or updates it if it is different.

#### Flowchart

```mermaid
flowchart TD
    Start(["Customer opens Payment Settings"]) --> ViewMethods["View available payment methods"]
    ViewMethods --> SelectMethod["Customer selects a payment method"]
    SelectMethod --> SetDefault["Customer sets it as default"]
    SetDefault --> ValidateMethod{Is method valid and active?}
    
    ValidateMethod -- No --> Error["Show error message"]
    ValidateMethod -- Yes --> HasExisting{Does customer have existing preferred method?}
    
    HasExisting -- No --> SetAsDefault["Set selected as preferred"]
    HasExisting -- Yes --> IsSame{Is this the same as current preferred?}
    
    IsSame -- Yes --> NoChange["No change needed"]
    IsSame -- No --> UpdateDefault["Update to new default method"]
    
    SetAsDefault --> Success["Show confirmation"]
    NoChange --> Success
    UpdateDefault --> Success
    Error --> EndNode(["End"])
    Success --> EndNode
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant App
    participant System

    Customer->>App: Opens Payment Settings
    App->>System: Request available payment methods
    System-->>App: Return list of methods
    App-->>Customer: Display payment methods

    Customer->>App: Selects a method + clicks "Set as Default"
    App->>System: Request to set method as default

    System->>System: Validate method exists and is active

    alt Method invalid or inactive
        System-->>App: Error
        App-->>Customer: Show error message
    else Method valid and active
        System->>System: Check if customer has existing preferred method

        alt No existing preferred
            System->>System: Set selected as preferred
            System-->>App: Success
            App-->>Customer: Show "Default payment method set"
        else Has existing preferred
            System->>System: Check if same as current preferred

            alt Same method
                System-->>App: No change needed
                App-->>Customer: Show "Already set as default"
            else Different method
                System->>System: Update to new default method
                System-->>App: Success
                App-->>Customer: Show "Default payment method updated"
            end
        end
    end
```

---

## Address

Customers manage delivery addresses used at checkout. Every route requires `x-customer-id`. An unknown customer is **401**. Another customer's address, or a soft-deleted address, is **404**. The first address is saved as the default. Setting a default clears the others in one transaction. Deleting the default promotes the newest remaining address.

| Use case | Endpoint | Flowchart | Sequence |
|---|---|---|---|
| [List addresses](#list-addresses) | `GET /addresses` | [flowchart](./address/list/list-addresses-flowchart.md) | [sequence](./address/list/list-addresses-sequence-diagram.md) |
| [Create address](#create-address) | `POST /addresses` | [flowchart](./address/create/create-address-flowchart.md) | [sequence](./address/create/create-address-sequence-diagram.md) |
| [Update address](#update-address) | `PATCH /addresses/:addressId` | [flowchart](./address/update/update-address-flowchart.md) | [sequence](./address/update/update-address-sequence-diagram.md) |
| [Delete address](#delete-address) | `DELETE /addresses/:addressId` | [flowchart](./address/delete/delete-address-flowchart.md) | [sequence](./address/delete/delete-address-sequence-diagram.md) |
| [Set default address](#set-default-address) | `PUT /addresses/:addressId/default` | [flowchart](./address/set-default/set-default-address-flowchart.md) | [sequence](./address/set-default/set-default-address-sequence-diagram.md) |

---

### List addresses

`GET /addresses` — active addresses for the customer, default first. An empty list is **200** with `addresses: []`.

#### Flowchart

```mermaid
flowchart TD
    Start(["GET /addresses"]) --> CheckAuth{Valid x-customer-id?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load[(Load addresses where deleted_at is null, default first)]
    Load --> Res200(["200 OK with customerId and addresses"])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: GET /addresses<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else valid customer header
        API->>Customers: listAddresses(customerId)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: listForCustomer(customerId)
            Addresses->>Store: listByCustomer(customerId)
            Store-->>Addresses: addresses
            Addresses-->>Customers: customerId + addresses
            Customers-->>API: address list
            API-->>Client: 200 OK { customerId, addresses }
        end
    end
```

---

### Create address

`POST /addresses` — required `city`, `area`, and `street`. The first address is the default. `isDefault: true` clears every other default in one transaction. Returns **201**.

#### Flowchart

```mermaid
flowchart TD
    Start(["POST /addresses"]) --> CheckAuth{Valid x-customer-id?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> ValidateBody{Valid body?}
    ValidateBody -- No --> Res400[400 Bad Request]
    ValidateBody -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Count{Any active addresses?}
    Count -- No --> SaveDefault[(Insert as default)]
    Count -- Yes --> Flag{isDefault true?}
    Flag -- Yes --> Tx[(Clear other defaults, then insert as default)]
    Flag -- No --> Save[(Insert with isDefault false)]
    SaveDefault --> Res201(["201 Created"])
    Tx --> Res201
    Save --> Res201
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: POST /addresses { city, area, street, ... }<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest body

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else body invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: createAddress(customerId, body)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: create(customerId, body)
            Addresses->>Store: createForCustomer(customerId, body)
            alt first address or isDefault true
                Store->>Store: transaction: clear defaults, insert isDefault true
            else not default
                Store->>Store: insert isDefault false
            end
            Store-->>Addresses: address
            Addresses-->>Customers: address
            Customers-->>API: address
            API-->>Client: 201 Created
        end
    end
```

---

### Update address

`PATCH /addresses/:addressId` — only fields sent in the body change. An empty body is **400**. Clearing `isDefault` on the only default is **409**.

#### Flowchart

```mermaid
flowchart TD
    Start(["PATCH /addresses/:addressId"]) --> CheckAuth{Valid x-customer-id?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> Validate{Valid params and body?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load{Address belongs to customer?}
    Load -- No --> Res404[404 Address not found]
    Load -- Yes --> Default{Setting isDefault false on the only default?}
    Default -- Yes --> Res409[409 Conflict]
    Default -- No --> Write{isDefault true?}
    Write -- Yes --> Tx[(Clear other defaults, then update)]
    Write -- No --> Save[(Update sent fields)]
    Tx --> Res200(["200 OK"])
    Save --> Res200
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: PATCH /addresses/:addressId<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else params or body invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: updateAddress(customerId, addressId, body)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: update(customerId, addressId, body)

            alt body has no fields
                Addresses-->>API: 400 Bad Request
                API-->>Client: 400 Bad Request
            else address not found
                Addresses->>Store: getById(customerId, addressId)
                Store-->>API: 404 Address not found
                API-->>Client: 404 Address not found
            else clearing the only default
                Addresses-->>API: 409 Conflict
                API-->>Client: 409 Conflict
            else address updated
                Addresses->>Store: transaction: update row, clear other defaults when needed
                Store-->>API: address
                API-->>Client: 200 OK
            end
        end
    end
```

---

### Delete address

`DELETE /addresses/:addressId` — soft delete. If it was the default, the newest remaining address becomes the default.

#### Flowchart

```mermaid
flowchart TD
    Start(["DELETE /addresses/:addressId"]) --> CheckAuth{Valid x-customer-id?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> Validate{Valid addressId?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load{Address belongs to customer?}
    Load -- No --> Res404[404 Address not found]
    Load -- Yes --> Soft[(Set deleted_at)]
    Soft --> WasDefault{Was default?}
    WasDefault -- Yes --> Promote[(Set newest remaining address as default)]
    WasDefault -- No --> Res200(["200 OK"])
    Promote --> Res200
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: DELETE /addresses/:addressId<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest params

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else addressId invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: deleteAddress(customerId, addressId)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: remove(customerId, addressId)
            Addresses->>Store: getById(customerId, addressId)

            alt not found
                Store-->>API: 404 Address not found
                API-->>Client: 404 Address not found
            else found
                Addresses->>Store: transaction: softRemove
                alt address was default
                    Store->>Store: promote newest remaining address
                end
                Store-->>API: deleted address
                API-->>Client: 200 OK
            end
        end
    end
```

---

### Set default address

`PUT /addresses/:addressId/default` — one default per customer. Setting the current default again is **200** with no write.

#### Flowchart

```mermaid
flowchart TD
    Start(["PUT /addresses/:addressId/default"]) --> CheckAuth{Valid x-customer-id?}
    CheckAuth -- No --> Res401[401 Unauthorized]
    CheckAuth -- Yes --> Validate{Valid addressId?}
    Validate -- No --> Res400[400 Bad Request]
    Validate -- Yes --> LoadCustomer{Customer exists?}
    LoadCustomer -- No --> Res401b[401 Unauthorized]
    LoadCustomer -- Yes --> Load{Address belongs to customer?}
    Load -- No --> Res404[404 Address not found]
    Load -- Yes --> Already{Already default?}
    Already -- Yes --> Res200(["200 OK, unchanged"])
    Already -- No --> Tx[(Clear other defaults, set this one)]
    Tx --> Res200b(["200 OK"])
```

#### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Address Controller
    participant Customers as Customer Service
    participant Addresses as Address Service
    participant Store as Address Repository

    Client->>API: PUT /addresses/:addressId/default<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest params

    alt header missing or invalid
        API-->>Client: 401 Unauthorized
    else addressId invalid
        API-->>Client: 400 Bad Request
    else valid
        API->>Customers: setDefaultAddress(customerId, addressId)
        Customers->>Customers: getCustomerById(customerId)

        alt customer not found
            Customers-->>API: 401 Unauthorized
            API-->>Client: 401 Unauthorized
        else customer exists
            Customers->>Addresses: setDefault(customerId, addressId)
            Addresses->>Store: getById(customerId, addressId)

            alt not found
                Store-->>API: 404 Address not found
                API-->>Client: 404 Address not found
            else already default
                Addresses-->>API: address
                API-->>Client: 200 OK
            else not default
                Addresses->>Store: transaction: clear other defaults, set isDefault true
                Store-->>API: address
                API-->>Client: 200 OK
            end
        end
    end
```

