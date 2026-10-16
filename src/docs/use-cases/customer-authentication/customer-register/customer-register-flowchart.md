```mermaid
flowchart TD
    Start([POST /customers/register]) --> CheckInput{Valid fullName, phoneNumber, password, email?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> CheckAvailable[(Check phone and email are available)]

    CheckAvailable --> PhoneTaken{Phone already registered?}
    PhoneTaken -- Yes --> Res409Phone[Return 409 Conflict: Phone number already registered]
    PhoneTaken -- No --> EmailTaken{Email already registered?}
    EmailTaken -- Yes --> Res409Email[Return 409 Conflict: Email already registered]

    EmailTaken -- No --> Tx[(Create user, customer, and OTP in one transaction)]
    Tx --> QueueSms[Queue OTP SMS TODO: log code in development]
    QueueSms --> Res201([Return 201 Created + customerId])
```
