# TRIST
**Trust every transaction.**

TRIST is a global digital-services marketplace designed around clear agreements, payment coordination, protected previews, and fair dispute handling.

## Current development build
The `development` branch contains:
- Reusable SVG TRIST logo and animated white-screen brand introduction.
- Google OAuth through Appwrite Cloud Web SDK 30.1.0.
- OAuth callback with returning-user routing based on Appwrite account preferences.
- Separate Customer and Provider account selection.
- Multi-step Customer onboarding: name, country, optional city, service interests and customer intent.
- Onboarding draft persistence in browser storage and Appwrite account preferences.
- Customer marketplace shell with responsive search, service categories, sample provider previews, and mobile navigation.
- Customer Chats, Projects and Profile destinations with Coming Soon states.
- Separate Provider Coming Soon destination.

## Hosting and authentication
- Appwrite project ID: `6b35a29900214c6c13eb`
- Endpoint: `https://fra.cloud.appwrite.io/v1`
- GitHub Pages hostname: `opeyemi888.github.io`
- Appwrite Web platform hostname must be registered in the TRIST project.
- Google OAuth redirect URI remains the Appwrite-generated callback URI.
- Never commit Google client secrets or API keys.

## Important product boundary
Provider cards are clearly labelled sample previews. Live listings, verified provider identities, real online presence, messaging, project workflows and payment processing require backend collections, permissions and services. No fake live data is shown.

All active work belongs on `development`. Keep `main` unchanged until explicitly approved.
