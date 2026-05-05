# Phone Verification API (Node.js + Express + MongoDB + JWT + Twilio)

This project fulfills your assignment requirements:
- Node.js + Express API server
- MongoDB persistence
- OTP-based phone verification (2-minute expiry)
- JWT-protected APIs
- Modularized code with production-style structure
- AWS Lambda + API Gateway deployment template
- Minimal frontend demo page

## Tech Stack
- Backend: Express, Mongoose, JWT, Twilio SDK
- Database: MongoDB
- Security: Helmet, CORS, rate limit
- Deployment: AWS SAM (API Gateway + Lambda)

## Project Structure
`src/config` environment and DB config  
`src/models` Mongoose models  
`src/controllers` route handlers  
`src/routes` API routes  
`src/middleware` JWT auth middleware  
`src/services` SMS sender implementation  
`public/index.html` minimal frontend demo  

## API Endpoints
- `POST /api/auth/register` register user and return JWT
- `POST /api/auth/login` login user and return JWT
- `POST /api/verification/send-code` (JWT) send OTP to phone
- `POST /api/verification/verify-code` (JWT) verify OTP and mark user verified
- `GET /api/verification/me` (JWT) fetch user profile
- `GET /api/health` health check

## Local Setup
1. Install dependencies:
   - `npm install`
2. Create a `.env` file in the project root.
3. Update env values:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - Twilio fields (or keep `USE_MOCK_SMS=true` for local testing)
4. Run:
   - `npm run dev`
5. Open:
   - `http://localhost:5000`

## Docker
1. Make sure Docker Desktop is running.
2. Create and update `.env` (same values used for local setup).
3. Build and start:
   - `docker compose up --build`
4. Open:
   - `http://localhost:5000`
5. Stop:
   - `docker compose down`

### Docker Troubleshooting (Windows)
- If you see `'docker' is not recognized`, Docker Desktop is not installed or not available in PATH.
- Install Docker Desktop (run PowerShell as Administrator):
  - `winget install -e --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements`
- If installer reports an admin/UAC issue, re-run the same command from an elevated terminal.
- After install, restart terminal/Cursor and verify:
  - `docker --version`
  - `docker compose version`

## GitHub Actions Workflow
- CI workflow file: `.github/workflows/ci.yml`
- Triggers on:
  - push to `main`/`master`
  - all pull requests
- Current checks:
  - `npm ci`
  - app smoke load (`require('./src/app')`)

## Twilio Notes
- For real SMS:
  - set `USE_MOCK_SMS=false`
  - set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
- For assignment demo without paid SMS:
  - keep `USE_MOCK_SMS=true`
  - OTP is printed in server logs

## Input Format
- `phoneNumber` must be in E.164 format (example: `+919876543210`)
- `code` must be a 6-digit OTP

## AWS API Gateway + Lambda Deployment (SAM)
1. Install AWS SAM CLI
2. Build:
   - `sam build`
3. Deploy:
   - `sam deploy --guided`
4. Configure environment variables in Lambda console (same as `.env`)

## Verification Flow
1. User registers/logs in and receives JWT
2. Authenticated user sends phone number
3. Server generates OTP, stores it with 2-minute expiry, sends SMS
4. User submits OTP
5. Server validates code + expiry and marks `isPhoneVerified=true`
