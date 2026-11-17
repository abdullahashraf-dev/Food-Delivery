```mermaid
flowchart TD
    Start([POST /customers/login/verify-otp]) --> CheckInput{Valid phoneNumber and otp?}
    CheckInput -- No --> Res400[Return 400 Bad Request]
    CheckInput -- Yes --> LoadUser[(Load user by phone)]

    LoadUser --> Eligible{Active verified customer?}
    Eligible -- No --> Res400Code[Return 400 Incorrect verification code]

    Eligible -- Yes --> LoadOtp[(Load latest unused OTP)]
    LoadOtp --> HasOtp{OTP exists and not expired?}
    HasOtp -- No --> Res400New[Return 400 Request a new code]
    HasOtp -- Yes --> Locked{Attempts reached max?}
    Locked -- Yes --> MarkUsed[(Mark OTP used)] --> Res429[Return 429 Request a new code]
    Locked -- No --> Match{Code matches?}
    Match -- No --> Increment[(Increment attempts)] --> Res400Code
    Match -- Yes --> Consume[(Mark OTP used)]
    Consume --> Session[(Sign tokens and store refresh token)]
    Session --> Res200([Return 200 OK with access and refresh tokens])
```
