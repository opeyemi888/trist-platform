# TRIST

**Trust every transaction.**

TRIST is a global digital-services marketplace designed around clear agreements, payment coordination, protected previews, and fair dispute handling.

## Current build

The `development` branch contains the first web authentication foundation:

- Responsive TRIST welcome and sign-in page.
- Google OAuth through the TRIST Appwrite project.
- OAuth callback page with an Appwrite session check.
- Protected onboarding handoff screen.

## Stack

- Static HTML, CSS, and JavaScript.
- Appwrite Cloud Web SDK 30.1.0.
- Appwrite project: TRIST (`6b35a29900214c6c13eb`).

## Hosting setup

Before testing sign-in, add the hostname serving this app as a **Web platform** in the TRIST Appwrite project. For GitHub Pages, the hostname is `opeyemi888.github.io` (do not include the repository path).

The Google OAuth client must have the exact callback URI shown by Appwrite's Google provider settings under **Authorized redirect URIs**. The OAuth client secret belongs only in Appwrite Console; never place it in this repository.

## Important

The onboarding screen is currently an authenticated handoff, not the final profile-verification workflow. Role selection, verified profile state, and returning-user routing must be backed by a designed Appwrite data model and server-enforced permissions before being treated as complete.

All active development is on `development`. Keep `main` unchanged until explicitly approved.
