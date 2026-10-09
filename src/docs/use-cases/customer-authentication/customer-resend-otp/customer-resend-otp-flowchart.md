```mermaid
flowchart TD
    Start([POST /customers/resend-otp]) --> CheckInput{Valid customerId?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> LoadCustomer[(Load customer by customerId)]

    LoadCustomer --> CustomerExists{Customer exists?}
    CustomerExists -- No --> Res404[Return 404 Not Found]
    CustomerExists -- Yes --> AlreadyVerified{Phone already verified?}
    AlreadyVerified -- Yes --> Res409[Return 409 Conflict]

    AlreadyVerified -- No --> CreateOtp[(Invalidate unused OTP and store a new code)]
    CreateOtp --> QueueSms[Queue OTP SMS TODO: log code in development]
    QueueSms --> Res200([Return 200 OK + customerId])
```
