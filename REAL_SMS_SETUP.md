# Real SMS OTP Setup

The app is already wired for Fast2SMS real phone OTP.

Fast2SMS documents the OTP API with:

- `authorization`: your API key
- `route`: `otp`
- `variables_values`: OTP value
- `numbers`: 10-digit mobile number

Set `sms.env` like this:

```env
PORT=3000
SMS_PROVIDER=fast2sms
SMS_API_KEY=paste_the_real_fast2sms_api_key_here
```

Then restart the app:

```powershell
npm.cmd start
```

Test one real SMS:

```powershell
npm.cmd run sms:test -- 9876543210
```

If SMS does not arrive, check these in Fast2SMS:

- The API key is copied from the dashboard, not typed manually.
- The account has SMS balance.
- OTP SMS route is enabled.
- The phone number is a valid Indian 10-digit number.
- The number is not blocking service/transactional SMS.
