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
    Error --> End(["End"])
    Success --> End
```
