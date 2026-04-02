# GEMINI.md - PAM Project Context

## Project Overview
**PAM (People @ Matla)** is a comprehensive employee portal designed for Matla Life. It serves as a central hub for employees to access news, resources, and profile management through a modern, visually rich interface.

The application is a single-page application (SPA) that emphasizes a "Glassmorphism" aesthetic, featuring a secure login flow with simulated multi-factor authentication (MFA).

### Core Technologies
- **Frontend:** HTML5, CSS3 (Vanilla), JavaScript (Vanilla).
- **Animation:** [Framer Motion](https://www.framer.com/motion/) (integrated via CDN and `package.json`).
- **Typography:** Google Fonts (Open Sans, Poppins).
- **Assets:** SVG logos and high-resolution background images for the login experience.

## Directory Structure & Key Files
- `pam-portal-v2.html`: The main entry point containing the application structure and embedded styles/scripts.
- `script.js`: Core logic for navigation, login flows, and UI interactions.
- `style.css`: Primary stylesheet defining the visual theme, variables, and responsive layouts.
- `update_bg.py`: A utility script used to update the login background images within the HTML file.
- `package.json`: Project configuration and dependencies (e.g., `framer-motion`).
- `matla-logo-*.svg`: Official branding assets.

## Building and Running

### Development Environment
1.  **Dependencies:** Run `npm install` to set up the Node.js environment (primarily for dependency tracking).
2.  **Running:** This is a static web project. Simply open `pam-portal-v2.html` in any modern web browser.
3.  **Background Updates:** Use `python update_bg.py` to programmatically update the background image references in the portal HTML.

### Testing
- **TODO:** No automated test suite is currently implemented. Manual verification of the login flow and page transitions is required.

## Development Conventions

### Architecture
- **Page System:** The UI is organized into `.page` containers. Navigation is handled by the `showPage(name)` function in `script.js`, which toggles the `active` class.
- **State Management:** Simple UI state (e.g., current page, login status) is managed through DOM manipulation and class toggling.

### Styling Standards
- **CSS Variables:** All primary colors and spacing are defined in `:root` variables within `style.css` and the HTML file for consistency.
- **Glassmorphism:** Extensive use of `backdrop-filter: blur()`, `rgba()` backgrounds, and thin borders (`var(--glass-border)`).
- **Naming:** Follows a functional naming convention:
    - `#page-{name}` for page containers.
    - `.nav-btn` and `.side-btn` for navigation elements.
    - `btn-{action}` for buttons.

### Login Flow
The portal uses a two-step login process:
1.  **Step 1:** Email and Password validation.
2.  **Step 2:** MFA (Microsoft Authenticator) simulation.
3.  **Transition:** Successful login transitions the UI from `#page-login` to `#app-shell`.
