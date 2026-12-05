# ⚡ ProofPass — Privacy-First Digital Identity Verification

> **Prove What Matters. Share Nothing Extra.**
>
> A complete, production-grade verifiable credentials platform with selective disclosure, digital signatures, and role-based dashboards.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Demo Accounts](#demo-accounts)
- [Project Structure](#project-structure)
- [Cryptography](#cryptography)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Features](#features)
- [Known Limitations](#known-limitations)

---

## Overview

ProofPass lets three types of actors interact with verifiable credentials:

| Role | Who | What they do |
|------|-----|-------------|
| **Issuer** | College, University, Employer | Signs and issues credentials to holders |
| **Holder** | Student, Professional | Stores credentials, selectively discloses claims |
| **Verifier** | Company, Organisation | Requests proof, cryptographically verifies claims |

**Example flow:**
1. College of Engineering issues a B.E. degree credential to Rahul Kumar (signed with ECDSA P-256 key)
2. ABC Technologies sends a verification request: "Does this applicant have a B.E. degree?"
3. Rahul selects only `qualification` and `institution` to share — NOT date of birth, address, or registration number
4. ProofPass generates a selective-disclosure presentation (SD-JWT style)
5. ABC Technologies verifies the cryptographic proof — gets only what was shared

---

## Architecture

```
proofpass/
├── server/          # Node.js + Express + MongoDB backend
│   └── src/
│       ├── models/          # Mongoose schemas
│       ├── routes/          # REST API endpoints
│       ├── middleware/       # JWT auth, role checks
│       ├── services/         # Crypto service (ECDSA + SD-JWT)
│       └── utils/           # Seed script, helpers, logger
├── client/          # React + Vite + Tailwind frontend
│   └── src/
│       ├── pages/           # Landing, Auth, Issuer, Holder, Verifier
│       ├── components/      # Reusable UI components
│       ├── contexts/        # Auth context (JWT session)
│       └── api/             # Axios API layer
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- npm or pnpm

### 1. Backend Setup

```bash
cd proofpass/server
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET
npm install
```

### 2. Seed Demo Data

```bash
npm run seed
```

This creates the three demo accounts and sample credentials.

### 3. Start Backend

```bash
npm run dev       # development (nodemon)
# OR
npm start         # production
```

Backend runs at **http://localhost:5000**

### 4. Frontend Setup

```bash
cd ../client
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

### 5. Open ProofPass

Navigate to [http://localhost:5173](http://localhost:5173)

---

## Demo Accounts

> ⚠️ Demo password: **`Demo@ProofPass2024`** — Change before any real deployment.

| Role | Name | Email | Password |
|------|------|-------|----------|
| **Issuer** | College of Engineering | `issuer@proofpass.demo` | `Demo@ProofPass2024` |
| **Holder** | Rahul Kumar | `holder@proofpass.demo` | `Demo@ProofPass2024` |
| **Verifier** | ABC Technologies | `verifier@proofpass.demo` | `Demo@ProofPass2024` |

**Pre-seeded data:**
- 3 credentials for the holder (B.E. Degree, Student Identity, Age Verification)
- 1 pending verification request from ABC Technologies
- 1 completed selective disclosure presentation

---

## Project Structure

### Backend (`server/src/`)

```
models/
  User.js              — name, email, role, publicKey, privateKeyEncrypted
  Credential.js        — signedCredential (SD-JWT), sdHashMap, status
  VerificationRequest.js — requiredClaims, purpose, qrCodeData
  Presentation.js      — disclosedClaims, cryptographicProof
  AuditLog.js          — action history

routes/
  auth.js              — /api/auth/register|login|me|profile
  credentials.js       — /api/credentials/issue|my|issued|:id|revoke|stats
  verification.js      — /api/verification/request|requests/*|stats
  presentations.js     — /api/presentations/create|reject|history|verify|results

services/
  cryptoService.js     — ECDSA P-256 key generation, signing, SD-JWT

middleware/
  auth.js              — JWT verification + role-based access
```

### Frontend (`client/src/`)

```
pages/
  Landing.jsx          — Marketing page
  Login.jsx / Register.jsx / ForgotPassword.jsx
  issuer/
    Dashboard.jsx      — Stats + recent activity
    IssueCredential.jsx — Credential form + signing flow
    ManageCredentials.jsx — Table with search/filter/revoke
    Profile.jsx        — Public key display
  holder/
    Dashboard.jsx      — Wallet overview
    Wallet.jsx         — Credential cards
    VerificationRequests.jsx — Incoming requests list
    SelectiveDisclosure.jsx — Claim picker + proof generation
    SharingHistory.jsx — Audit of past disclosures
  verifier/
    Dashboard.jsx      — Stats + Recharts graph
    CreateRequest.jsx  — Request form + QR code
    VerificationResults.jsx — Proof results with status
    QRVerification.jsx — QR scan / paste verification
```

---

## Cryptography

### Key Generation
Each Issuer account gets an **ECDSA P-256** key pair on registration:
- Public key (JWK) — stored in MongoDB, shared with verifiers
- Private key (JWK) — stored encrypted in MongoDB (demo: base64 encoded for simplicity)

### Credential Signing
Credentials are signed as **JWTs** using the issuer's private ECDSA key:
```
header: { alg: "ES256", typ: "JWT" }
payload: {
  jti: "<uuid>",
  iss: "<issuerId>",
  sub: "<holderId>",
  iat: <timestamp>,
  exp: <expiry>,
  credentialType: "degree",
  _sd: ["<hash1>", "<hash2>", ...]   // SD-JWT style
}
```

### Selective Disclosure (SD-JWT Style)
1. For each sensitive claim (name, DOB, address, regNo, etc.):
   - Generate a random 32-byte salt
   - Compute `SHA-256([salt, claimName, claimValue])` → digest
   - Add digest to `_sd` array in JWT payload
2. `sdHashMap` stored server-side: `{ claimName: { salt, value, hash } }`
3. When holder approves disclosure:
   - Append `~base64url([salt, claimName, value])` for each selected claim
   - Final token: `<signed-jwt>~<disclosure1>~<disclosure2>`
4. Verifier checks:
   - JWT signature (using issuer public key)
   - Each disclosure hash matches one in `_sd`
   - Credential not expired or revoked

### Verification
```
POST /api/presentations/verify
Body: { presentationToken: "<sdJWT>" }
Response: {
  valid: true,
  disclosedClaims: { qualification: "B.E. Computer Engineering", institution: "College of Engineering" },
  issuerName: "College of Engineering",
  credentialType: "degree",
  signatureValid: true,
  expired: false,
  revoked: false
}
```

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, get JWT |
| GET | `/api/auth/me` | Bearer | Get current user |
| PUT | `/api/auth/profile` | Bearer | Update profile |

### Credentials (Issuer)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/credentials/issue` | Issuer | Issue new credential |
| GET | `/api/credentials/issued` | Issuer | All issued credentials |
| GET | `/api/credentials/stats` | Issuer | Dashboard stats |
| PUT | `/api/credentials/:id/revoke` | Issuer | Revoke credential |

### Credentials (Holder)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/credentials/my` | Holder | My credentials |
| GET | `/api/credentials/:id` | Holder/Issuer | Single credential |

### Verification
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/verification/request` | Verifier | Create request + QR |
| GET | `/api/verification/requests/incoming` | Holder | Requests for me |
| GET | `/api/verification/requests/sent` | Verifier | Requests I sent |
| GET | `/api/verification/stats` | Verifier | Dashboard stats |

### Presentations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/presentations/create` | Holder | Selective disclosure |
| POST | `/api/presentations/reject` | Holder | Reject request |
| GET | `/api/presentations/history` | Holder | Sharing history |
| POST | `/api/presentations/verify` | Public | Verify a proof |
| GET | `/api/presentations/results` | Verifier | Results received |

---

## Environment Variables

### server/.env
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/proofpass
JWT_SECRET=your-very-long-random-secret-here
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

> **Production**: Use a secrets manager (AWS Secrets Manager, HashiCorp Vault) for JWT_SECRET and private keys. Never commit `.env` to source control.

---

## Features

### ✅ Implemented
- [x] Landing page with workflow illustration
- [x] JWT authentication (register, login, role-based)
- [x] Issuer dashboard with stats
- [x] Credential issuance with ECDSA P-256 signing
- [x] SD-JWT style selective disclosure
- [x] Holder digital wallet (credential cards)
- [x] Verification request creation with QR code
- [x] Selective disclosure UI (claim picker)
- [x] Cryptographic presentation verification
- [x] Credential revocation
- [x] Expiry detection
- [x] Verifier dashboard with Recharts analytics
- [x] QR code verification flow
- [x] Sharing history / audit log
- [x] Search and filter on credential management
- [x] Role-based access control (frontend + backend)
- [x] Responsive mobile layout
- [x] Demo data seed script

### 🚧 Known Limitations / Future Work
- [ ] Private keys stored as encrypted strings in DB (demo only) — production should use HSM or KMS
- [ ] Email notifications stubbed — integrate SendGrid/Nodemailer with SMTP
- [ ] True W3C Verifiable Credentials format (instead of custom SD-JWT) would be a natural next step
- [ ] Mobile QR camera scanning (currently paste-based)
- [ ] Formal DID (Decentralised Identity) support
- [ ] Multi-credential presentations (combining claims from multiple credentials)

---

## License

MIT — built for educational and hackathon purposes.

---

*Built with ❤️ using React, Node.js, MongoDB and ECDSA cryptography.*
