# Laravel Passkey Authentication

This Laravel application demonstrates passwordless authentication using WebAuthn/Passkeys.

## Features

- ✅ Traditional email/password authentication (Laravel Breeze)
- 🔑 Passkey/WebAuthn authentication for passwordless login
- 📱 Support for biometric authentication (Face ID, Touch ID, Windows Hello, etc.)
- 🔐 Secure, phishing-resistant authentication
- 👤 User profile management with passkey registration

## Requirements

- PHP 8.2+
- Composer
- Node.js & NPM
- PostgreSQL (or MySQL/SQLite with configuration changes)
- HTTPS connection (required for WebAuthn in production)

## Installation

1. **Install Dependencies**
   ```bash
   composer install
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Database Setup**

   Update your `.env` file with database credentials:
   ```
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=laravel_passkey
   DB_USERNAME=postgres
   DB_PASSWORD=
   ```

4. **Run Migrations**
   ```bash
   php artisan migrate
   ```

5. **Build Assets**
   ```bash
   npm run build
   # or for development
   npm run dev
   ```

6. **Start the Server**
   ```bash
   php artisan serve
   ```

## Usage

### Creating an Account

1. Navigate to `/register`
2. Create an account with email and password
3. After registration, log in to your account

### Adding a Passkey

1. Go to your profile page (`/profile`)
2. Find the "Passkey Authentication" section
3. Click "Register New Passkey"
4. Follow your device's prompts (Touch ID, Face ID, Windows Hello, security key, etc.)
5. Your passkey is now registered!

### Logging in with Passkey

1. Navigate to `/login`
2. Click "Login with Passkey" button
3. Follow your device's authentication prompt
4. You're logged in without entering a password!

## How It Works

### WebAuthn Flow

**Registration:**
1. User clicks "Register New Passkey"
2. Browser requests public key creation options from server
3. Server generates a challenge and sends it to the browser
4. Browser calls WebAuthn API to create credentials
5. User authenticates with their device (biometric, PIN, etc.)
6. Browser sends public key credentials to server
7. Server validates and stores the credentials

**Authentication:**
1. User clicks "Login with Passkey"
2. Browser requests authentication options from server
3. Server generates a challenge and sends list of allowed credentials
4. Browser calls WebAuthn API to get assertion
5. User authenticates with their device
6. Browser sends assertion to server
7. Server validates the signature and logs user in

## Technical Details

### Key Components

- **Backend Package:** `laragear/webauthn` - Laravel WebAuthn implementation
- **Frontend:** Custom JavaScript using native WebAuthn API
- **Database:** Passkeys stored in `webauthn_credentials` table
- **User Model:** Enhanced with `WebAuthnAuthentication` trait

### Routes

- `POST /webauthn/register/options` - Get registration options
- `POST /webauthn/register` - Register a new passkey
- `POST /webauthn/login/options` - Get authentication options
- `POST /webauthn/login` - Authenticate with passkey

### Security Features

- Cryptographic challenge-response authentication
- Public key cryptography (no shared secrets)
- Phishing resistant (origin-bound credentials)
- Replay attack prevention
- Credential counter tracking

## Browser Compatibility

Passkeys require browser support for WebAuthn API:
- ✅ Chrome/Edge 67+
- ✅ Firefox 60+
- ✅ Safari 13+
- ✅ Opera 54+

## Production Considerations

1. **HTTPS Required:** WebAuthn only works over HTTPS (except localhost)
2. **Domain Configuration:** Set `WEBAUTHN_ID` in `.env` to your domain
3. **Multiple Domains:** Configure `WEBAUTHN_ORIGINS` for cross-domain support
4. **User Experience:** Always provide fallback to password authentication
5. **Recovery:** Encourage users to register multiple passkeys

## Troubleshooting

### "Not allowed" error
- Ensure you're using HTTPS or localhost
- Check that WebAuthn is supported in your browser
- Verify user interaction (must be triggered by user action)

### Passkey not working after registration
- Clear browser data and try again
- Check server logs for validation errors
- Ensure database credentials table exists

### Login fails after successful authentication
- Check session configuration
- Verify CSRF token is present
- Check server error logs

## Resources

- [WebAuthn Guide](https://webauthn.guide/)
- [Laragear WebAuthn Documentation](https://github.com/Laragear/WebAuthn)
- [W3C WebAuthn Specification](https://www.w3.org/TR/webauthn-2/)
- [Laravel Breeze Documentation](https://laravel.com/docs/breeze)

## License

This project is open-sourced software licensed under the MIT license.
