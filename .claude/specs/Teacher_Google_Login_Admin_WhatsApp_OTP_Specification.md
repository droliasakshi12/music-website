# Teacher Google Login with Admin WhatsApp OTP Verification

## Software Requirement Specification (SRS)

### Module

Teacher Authentication

------------------------------------------------------------------------

## Objective

Allow teachers to sign in using Google Authentication.

For **new teachers**, an OTP will be sent to the **Admin's WhatsApp
number** for verification.

The teacher must enter the OTP before access is granted.

Once verified successfully, the teacher becomes an approved teacher.

From the second login onward, the OTP verification screen will never
appear again.

------------------------------------------------------------------------

# Business Rules

## Existing Teacher

If: - Teacher already exists - Status = Approved - OTP already verified

Then: - No OTP is generated. - No WhatsApp message is sent. - Login is
completed immediately.

## New Teacher

If the teacher logs in for the first time:

-   Create Teacher Profile.
-   Status = Pending Verification.
-   Generate OTP.
-   Send OTP to Admin WhatsApp.
-   Show OTP Verification Screen.
-   Teacher cannot access the dashboard until OTP is verified.

------------------------------------------------------------------------

# Login Flow

``` text
Teacher
    │
    ▼
Continue with Google
    │
    ▼
Google Authentication Successful
    │
    ▼
Backend receives Google Profile
    │
    ▼
Check Teachers Collection
    │
    ├── Existing + Approved
    │      │
    │      ▼
    │   Generate JWT
    │      │
    │      ▼
    │   Dashboard
    │
    └── New / Pending
           │
           ▼
    Create Teacher Record
           │
           ▼
       Generate OTP
           │
           ▼
 Send OTP to Admin WhatsApp
           │
           ▼
 Return otp_required = true
           │
           ▼
 Frontend Shows OTP Screen
           │
           ▼
 Teacher Enters OTP
           │
           ▼
 Backend Verifies OTP
           │
    ┌──────┴─────────┐
    │                │
 Invalid OTP    Correct OTP
    │                │
Stay on Screen   Approve Teacher
    │                │
    │          Generate JWT
    │                │
    └──────────────► Dashboard
```

------------------------------------------------------------------------

# Frontend Flow

1.  Teacher clicks **Continue with Google**.
2.  Google authentication succeeds.
3.  Backend checks if the teacher already exists.

### Existing Teacher

``` json
{
  "login_completed": true,
  "token": "JWT"
}
```

Dashboard opens immediately.

### New Teacher

``` json
{
  "login_completed": false,
  "otp_required": true,
  "teacher_id": "..."
}
```

Frontend immediately replaces the login screen with an OTP verification
screen.

Teacher cannot: - Access dashboard - Receive JWT - Start a session

until OTP verification succeeds.

------------------------------------------------------------------------

# OTP Screen

## Fields

-   Verification Code (6 digits)

## Buttons

-   Verify
-   Resend Code

## Message

> Verification code has been sent to the academy administrator. Please
> contact the administrator to obtain the verification code.

------------------------------------------------------------------------

# Admin WhatsApp Message

``` text
🔔 New Teacher Login Request

Teacher Name:
Rahul Sharma

Email:
rahul@gmail.com

Verification Code:
483921

This code expires in 10 minutes.
```

------------------------------------------------------------------------

# Database Design

## Teachers Collection

``` json
{
  "_id": "...",
  "user_id": "...",
  "name": "Rahul",
  "email": "rahul@gmail.com",
  "picture": "...",
  "status": "pending",
  "otp_verified": false,
  "verification_completed_at": null,
  "last_login": null,
  "created_at": "..."
}
```

## OTP Collection

``` json
{
  "_id": "...",
  "teacher_id": "...",
  "otp_hash": "<hashed_otp>",
  "expires_at": "...",
  "verified": false,
  "attempts": 0,
  "created_at": "..."
}
```

Store only the hashed OTP.

------------------------------------------------------------------------

# API Endpoints

## POST /auth/google

### Existing Teacher

``` json
{
  "login_completed": true,
  "token": "JWT"
}
```

### New Teacher

``` json
{
  "login_completed": false,
  "otp_required": true,
  "teacher_id": "..."
}
```

------------------------------------------------------------------------

## POST /teacher/verify-otp

Request

``` json
{
  "teacher_id": "...",
  "otp": "483921"
}
```

Success

``` json
{
  "verified": true,
  "token": "JWT"
}
```

Failure

``` json
{
  "verified": false,
  "message": "Invalid verification code"
}
```

------------------------------------------------------------------------

## POST /teacher/resend-otp

Generates a new OTP, invalidates the previous OTP, and sends a new
WhatsApp message.

------------------------------------------------------------------------

# OTP Rules

-   Length: 6 digits
-   Expiry: 10 minutes
-   Maximum Attempts: 3
-   One active OTP per teacher
-   Resend invalidates previous OTP
-   Rate limit resend requests
-   No JWT before successful OTP verification
-   Delete or invalidate OTP after successful verification

------------------------------------------------------------------------

# Security Rules

-   Use cryptographically secure OTP generation.
-   Store only hashed OTP values.
-   Never expose OTP in API responses.
-   Validate OTP expiry before verification.
-   Lock verification after maximum failed attempts.
-   Record verification timestamp.
-   Log verification events for auditing.

------------------------------------------------------------------------

# UI Behaviour

## Existing Teacher

Google Login → Dashboard

## New Teacher

Google Login → OTP Screen → Correct OTP → Dashboard

## Wrong OTP

Google Login → OTP Screen → Invalid OTP → Stay on OTP Screen

------------------------------------------------------------------------

# Recommended Schema Changes

## Teachers Collection

Add:

-   status
-   otp_verified
-   verification_completed_at
-   last_login

## New OTP Collection

Maintain OTPs separately from the teacher document.

------------------------------------------------------------------------

# Implementation Notes

-   OTP verification is required **only once** for every new teacher.
-   Existing approved teachers bypass OTP completely.
-   Dashboard access is blocked until verification succeeds.
-   JWT/session is generated only after OTP verification.
-   Admin manually shares the received OTP with the teacher after
    verifying their identity.
