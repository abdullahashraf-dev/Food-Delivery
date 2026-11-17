```mermaid
flowchart TD
    Start([POST /customers/forgot-password]) --> CheckInput{Valid phoneNumber?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> LoadUser[(Load user by phone)]

    LoadUser --> Eligible{Active verified customer?}
    Eligible -- No --> Res200([Return 200 OK: same message, no code stored])

    Eligible -- Yes --> CreateOtp[(Invalidate unused OTP and store a new code)]
    CreateOtp --> QueueSms[Queue OTP SMS TODO: log code in development]
    QueueSms --> Res200
```
