# OpenMemory Guide - PAM

## Overview
**Project ID:** PAM
**Description:** A modern, single-page employee portal for Matla Life, featuring a secure login flow, MFA simulation, and a visually rich "Glassmorphism" interface.

## Architecture
- **Type:** Static Web Application (SPA).
- **Core Loop:** 
    1. User lands on Login Page.
    2. Step-by-step authentication (Credentials -> MFA).
    3. Transition to App Shell (Main Portal).
    4. Client-side routing via class toggling (`active` class).
- **Styling:** CSS Variable-driven "Liquid Glass" premium theme. Focused on dark mode, high-contrast gold accents, and deep translucency.

## User Defined Namespaces
- [Leave blank - user populates]

## Components
- **Login Module:** Handles the two-step authentication process.
    - `goToMFA()`: Validates credentials and moves to OTP step.
    - `doLogin()`: Finalizes authentication and reveals the portal.
- **App Shell:** The main container for the portal content after login.
- **Navigation:** Managed by `showPage(name)`, synchronizing sidebar/nav buttons with content visibility.
- **News Ticker:** Dynamic update ticker for company news.
- **Liquid Glass UI:** Premium UI components with backdrop-blur, saturation boosts, and subtle borders.

## Patterns
- **Page Management:** Use `.page` class for content sections. Toggle visibility using `showPage(name)`.
- **Styling Tokens:** Reference `:root` variables (e.g., `--orange`, `--navy-dark`, `--premium-gradient`) for all design elements.
- **Glassmorphism:** Apply `backdrop-filter: blur(30px) saturate(150%)` and semi-transparent backgrounds to cards and overlays.
- **Animations:**
    - `premiumFade`: Scale and blur transition for page/modal entrances.
    - `slowPan`: Background image ken-burns style panning.
    - `floatPremium`: Floating effect for logos and hero elements.
    - `cardEntrance`: Slide-in effect for login and dashboard cards.
- **Utilities:** Python script (`update_bg.py`) for maintaining asset paths in HTML.
