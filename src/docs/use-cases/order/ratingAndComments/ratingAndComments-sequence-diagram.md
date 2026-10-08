```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer Client
    participant API as Customer Controller
    participant Customers as Customer Service
    participant Ratings as Rating Service
    participant Orders as Order Service
    participant CustomerRepo as Customer Repository
    participant RatingRepo as Rating Repository

    Client->>API: POST /customers/ratingAndComments { orderId, rating, comment? }<br/>[Header: x-customer-id]
    API->>API: requireCustomerHeader + validateRequest body

    alt missing/invalid customer header
        API-->>Client: 401 Unauthorized
    else invalid body
        API-->>Client: 400 Bad Request
    else valid request
        API->>Customers: ratingAndComments(customerId, body)
        Customers->>Ratings: ratingAndComments(customerId, input)
        Ratings->>CustomerRepo: requireActiveCustomer(customerId)

        alt customer missing/deactivated
            CustomerRepo-->>Ratings: 401 or 403 error
            Ratings-->>API: error
            API-->>Client: 401 / 403
        else active customer
            Ratings->>Orders: getOrderDetails(customerId, orderId)
            Orders->>CustomerRepo: requireActiveCustomer(customerId)
            Orders->>Orders: load order by orderId and customerId

            alt order missing or not owned
                Orders-->>Ratings: 404 Order not found
                Ratings-->>API: 404 error
                API-->>Client: 404 Not Found
            else order not delivered
                Ratings-->>API: 409 Order is not delivered yet
                API-->>Client: 409 Conflict
            else order delivered
                Ratings->>RatingRepo: findByOrderId(orderId)

                alt no existing rating
                    RatingRepo-->>Ratings: null
                    Ratings->>RatingRepo: create({ userId, restaurantId, orderId, rating, comment })
                    RatingRepo-->>Ratings: rating
                    Ratings-->>API: { ...rating, created: true }
                    API-->>Client: 200 OK { created: true }
                else existing rating
                    RatingRepo-->>Ratings: existing rating
                    Ratings->>RatingRepo: update(rating, comment?)
                    RatingRepo-->>Ratings: updated rating
                    Ratings-->>API: { ...rating, created: false }
                    API-->>Client: 200 OK { created: false }
                end
            end
        end
    end
```
