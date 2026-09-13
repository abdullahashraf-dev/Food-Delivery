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
