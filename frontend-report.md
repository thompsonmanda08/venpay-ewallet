# Frontend ↔ Backend API Report

**Date:** 2026-05-14  
**From:** Frontend (React Native — VenPay Wallet)  
**Re:** Endpoint discrepancies, missing endpoints, and clarification requests

---

## 1. Payload Mismatches

### 1.1 Wallet Transfer — `POST /api/v1/client/wallet/transfer`

**Swagger says:**
```json
{
  "from_wallet_id": "uuid",
  "phone": "0975393636",
  "amount": 10.00
}
```

**Frontend currently sends:**
```json
{
  "from_wallet_id": "uuid",
  "to_user_id": "uuid",
  "amount": 10.00
}
```

**Issue:** Frontend does a user lookup by phone first (`GET /client/user/lookup?phone=...`), gets back a `user_id`, then passes `to_user_id` to the transfer endpoint.

**Question for backend:** Does the transfer endpoint accept `to_user_id` (UUID) or `phone` (string)? If it's `phone`, the frontend will skip the lookup step and pass the raw phone number. If it's `user_id`, update the swagger to reflect that.

---

### 1.2 Wallet Transaction History — `GET /api/v1/client/wallet/{wallet_id}/history`

**Swagger says:** query params `limit` (default 20) and `offset` (default 0)

**Frontend currently sends:**
```
?start_date=2026-04-14&end_date=2026-05-15&page=1&limit=20
```

**Issues:**
- Frontend sends `page` (1-based) — swagger defines `offset` (0-based). Are both accepted?
- Frontend sends `start_date` / `end_date` for date filtering — swagger doesn't document these. Are they supported?

**Request:** Document all supported query params for this endpoint. If date filtering isn't supported server-side, let us know and we'll filter client-side.

---

## 2. Missing Endpoints (Frontend Needs These)

### 2.1 Update Profile — `PATCH /api/v1/client/user/profile`

Swagger documents this endpoint. Frontend has the UI for profile editing but the service call is not wired up because the request/response contract wasn't confirmed.

**Frontend will send (any subset of):**
```json
{
  "first_name": "string",
  "last_name": "string",
  "email": "string",
  "phone": "string"
}
```

**Confirm:** Does a successful `200` response return the full updated `User` object? Frontend needs the updated user data to refresh the session.

---

### 2.2 Change Password — `PATCH /api/v1/client/user/password`

Swagger documents this. Not yet implemented on the frontend pending confirmation.

**Frontend will send:**
```json
{
  "password": "NewPass@1234"
}
```

**Questions:**
- Does the request also require the **current password** for verification? If yes, add `current_password` field to the swagger — frontend will include it.
- What does a `200` response body look like? Just `{ "message": "..." }` or full user object?

---

### 2.3 Token Refresh — `GET /api/v1/client/user/token-refresh`

Swagger documents this. Currently not called — sessions expire and users get silently logged out.

**Request:** Confirm the endpoint is live. Frontend will call it automatically before token expiry using the `expires_in` value from the login response. The `AuthResponse` schema should remain consistent (`token`, `expires_in`, `token_type`).

---

## 3. Registration — Extra Fields Being Sent

Frontend currently sends `confirmPassword` to `POST /api/v1/client/user/registration`. This is a client-side validation field only and should be stripped before the API call. No action needed on backend side — flagging for awareness.

---

## 4. Zamtel Numbers on Top-up

Swagger documents that Zamtel numbers (`095` / `075`) are **not supported** on `POST /api/v1/client/wallet/topup` and will return `400`.

**Request:** Confirm the exact error response body so the frontend can show a specific message:
```json
{ "error": "Zamtel numbers are not supported" }
```
or is it a different shape? Frontend currently shows a generic error toast.

---

## 5. File Uploads (KYC Documents)

### 5.1 Upload — `POST /api/v1/files/{collection}`

Collections: `avatars`, `kyc_documents`

Frontend has KYC document upload UI in the registration flow but the service call is not yet wired up. Confirming the expected request format:

- `multipart/form-data` with field name `file`?
- Does `kyc_documents` require auth (`Authorization: Bearer ...`)? Swagger doesn't show `security: bearerAuth` on this endpoint but `avatars` seems public.
- The `record_id` in the returned `FileRecord` — is this the `user_id` of the authenticated user, or a separate document record ID?

---

## 6. Withdrawal Flow — OTP Confirmation

`POST /api/v1/client/wallet/{wallet_id}/init-withdraw` is implemented and working — it triggers an OTP to the user.

However, the OTP confirmation endpoint (`POST /api/v1/backoffice/client/wallet/withdrawal`) is under the **backoffice** namespace. There is **no client-facing endpoint** to confirm the OTP.

**Question:** How does the client complete the withdrawal after receiving the OTP?
- Is the OTP confirmed via a separate client endpoint not yet in the swagger?
- Or is it handled out-of-band (e.g., USSD, SMS reply)?

Frontend currently shows "withdrawal initiated" and stops — no OTP entry UI exists. Clarification needed before we build the confirmation step.

---

## 7. Summary Table

| # | Endpoint | Status | Action Needed |
|---|----------|--------|---------------|
| 1.1 | `POST /client/wallet/transfer` | ⚠️ Mismatch | Confirm: `phone` or `to_user_id`? |
| 1.2 | `GET /client/wallet/{id}/history` | ⚠️ Mismatch | Document all supported query params |
| 2.1 | `PATCH /client/user/profile` | ❌ Not wired | Confirm response shape |
| 2.2 | `PATCH /client/user/password` | ❌ Not wired | Confirm if `current_password` required |
| 2.3 | `GET /client/user/token-refresh` | ❌ Not called | Confirm endpoint is live |
| 4 | `POST /client/wallet/topup` (Zamtel) | ⚠️ Unclear | Confirm exact `400` error body |
| 5 | `POST /files/{collection}` | ❌ Not wired | Confirm auth requirement + `record_id` semantics |
| 6 | Withdrawal OTP confirm | ❌ Missing | Client endpoint needed or flow clarification |
