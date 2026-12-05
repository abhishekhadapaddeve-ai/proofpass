# ProofPass API

Express/Mongoose API for the existing ProofPass client. The workspace supplied for this task contains no React/Vite client, so the UI has not been modified.

## Run locally

1. Install MongoDB locally or provide an accessible MongoDB URI.
2. Copy `.env.example` to `.env` and set `MONGO_URI`, two distinct random 32+ character JWT secrets, and `CLIENT_URL`.
3. Generate an RSA 2048+ key pair. Set `ISSUER_PRIVATE_KEY` and `ISSUER_PUBLIC_KEY` to PEM contents with escaped newlines, or to readable key file paths. Keep the private key outside source control; use a KMS/HSM in production.
4. Run `npm install` and `npm run dev`.

The service listens on port 4000 by default. The health check is `GET /api/health`. Access tokens expire after 15 minutes; the rotating refresh token is held in an HttpOnly, same-site cookie. Configure HTTPS for production.

## API notes

Register with `{ fullName, email, password, role, organization? }`; roles are `issuer`, `holder`, and `verifier`. Login returns a short-lived bearer access token. Credential issuance accepts `{ holderEmail, type, title, claims, expiresAt?, documentId? }`. A holder can approve only a subset of the requested claims. Verification request actions are under `/api/verification/requests` and public credential checks are at `/api/verify/:verificationId`.

Uploads use multipart field `file`. Files are stored outside static web serving, checked against extension, MIME type, and magic bytes, and downloadable only by the owner. The API implements MVP selective disclosure by returning approved fields; it is not zero-knowledge cryptography.

## Current limits

Registration is open for all three roles; issuer identity is not independently vetted. One environment-configured signing key is currently used for all issuers and public verification expects its matching public key. Refresh/logout requires browser cookie support. End-to-end flows require a configured MongoDB instance and RSA key pair. The React frontend was not present in the supplied workspace, so no client integration has been made.
