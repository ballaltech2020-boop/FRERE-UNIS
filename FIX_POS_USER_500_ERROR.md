# Fix: POS User Creation 500 Error

## Problem

When creating a POS user via `POST /pos/{posId}/users`, the API was returning a **500 Internal Server Error** with the message "Internal Server Error".

## Root Cause

The frontend was sending `password_hash` and `pin_hash` fields to the backend, but the API endpoint expects **plain text `password` and `pin`** fields. The backend performs the hashing internally.

### Wrong Format (Before)

```javascript
const userData = {
  first_name: "John",
  last_name: "Doe",
  username: "johndoe",
  phone: "+224...",
  email: "john@example.com",
  role: "cashier",
  is_active: true,
  allowed_login_start: "09:00",
  allowed_login_end: "18:00",
  password_hash: "hashedvalue", // ❌ WRONG
  pin_hash: "hashedvalue", // ❌ WRONG
};
```

### Correct Format (After)

```javascript
const userData = {
  first_name: "John",
  last_name: "Doe",
  username: "johndoe",
  phone: "+224...",
  email: "john@example.com",
  role: "cashier",
  is_active: true,
  allowed_login_start: "09:00",
  allowed_login_end: "18:00",
  password: "mypassword123", // ✅ Plain text
  pin: "0000", // ✅ Plain text (valeur par défaut)
};
```

## Changes Made

### 1. **admin-app/src/pages/Utilisateurs/AjouterPOSUser.jsx**

- Changed `password_hash` → `password` in userData object
- Changed `pin_hash` → `pin` in userData object (hardcoded to '0000')
- Removed unused `hashPassword()` function
- Added enhanced console logging to show field presence

### 2. **admin-app/src/pages/PointsVente/DetailsPOS.jsx**

- Updated initial state from `password_hash` → `password`
- Updated initial state from `pin_hash` → `pin`
- Fixed form input `name` attributes to match state
- Updated form submission logic to use `password` and `pin`

### 3. **admin-app/src/services/api.js**

- Added console logging to `createPOSUser()` to show:
  - POS ID being used
  - User data object
  - Payload size and content
  - Field verification

### 4. **admin-app/src/pages/Utilisateurs/ModifierPOSUser.jsx**

- Changed `password_hash` → `password` in userData object
- Removed unused `hashPassword()` function

## Testing

To test the fix:

1. Navigate to **Admin Dashboard** → **Utilisateurs** → **Ajouter Utilisateur POS**
2. Fill in the form with:

   - **Point de vente**: Select a POS from dropdown
   - **Prénom**: John
   - **Nom**: Doe
   - **Nom d'utilisateur**: johndoe
   - **Téléphone**: +224622334455
   - **Email**: john@example.com
   - **Rôle**: Cashier
   - **Mot de passe**: password123
   - **Confirmer mot de passe**: password123

3. Click **S'inscrire**

### Expected Behavior

- ✅ Form should submit successfully
- ✅ Browser console should show:
  - "🔵 Creating POS user for POS ID: 4"
  - "📤 User data being sent: {...}"
  - "📄 Payload JSON: {...}"
- ✅ User should be redirected to utilisateurs page
- ✅ No 500 error should occur

### Debug Logs

Check the browser console (F12 → Console tab) for these debug messages:

```
📋 Form data before submission: {...}
📝 User data object (prepared for API): {...}
🎯 Target POS ID: 4
🔐 Password field sent: ✓ Present
🎯 PIN field sent: ✓ Present (0000)
🔵 Creating POS user for POS ID: 4
📤 User data being sent: {...}
📦 Payload size: 289 bytes
📄 Payload JSON: {...}
```

## API Documentation

The `/pos/{posId}/users` endpoint expects:

| Field                 | Type    | Required | Description                                |
| --------------------- | ------- | -------- | ------------------------------------------ |
| `first_name`          | string  | No       | User's first name                          |
| `last_name`           | string  | No       | User's last name                           |
| `username`            | string  | Yes      | Unique username                            |
| `phone`               | string  | Yes      | Phone number                               |
| `email`               | string  | No       | Email address                              |
| `password`            | string  | Yes      | Plain text password (backend hashes it)    |
| `pin`                 | string  | Yes      | Plain text PIN (backend hashes it)         |
| `role`                | string  | Yes      | 'responsable', 'cashier', or 'storekeeper' |
| `is_active`           | boolean | No       | Account active status                      |
| `allowed_login_start` | string  | No       | Login start time (HH:MM format)            |
| `allowed_login_end`   | string  | No       | Login end time (HH:MM format)              |

## Notes

- The PIN is hardcoded to '0000' for new users (can be changed by user after login)
- Passwords are hashed by the backend using bcrypt
- All other fields match the documented API specification
