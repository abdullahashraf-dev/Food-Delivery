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
