# Migrate Mate - Subscription Cancellation Flow

## 1. Project Overview

This project is a high-fidelity implementation of a multi-step subscription cancellation flow for Migrate Mate, built from a Figma design. It features a sophisticated, branching user journey, deterministic A/B testing for a downsell offer, and robust security measures. The application is built with a modern tech stack, including Next.js, TypeScript, Tailwind CSS, and Supabase for the backend.

The primary goal was to create a pixel-perfect user experience that not only handles the cancellation process gracefully but also gathers valuable user feedback and attempts to retain users with a targeted offer.

---

## 2. Architecture & Design Decisions

The application is built on a modern, component-based architecture designed for scalability and maintainability.

-   **Frontend**: Built with **Next.js** and the **App Router**, which provides a robust framework for server-side rendering and API routes. The UI is composed of modular **React** components, ensuring reusability and separation of concerns. **Tailwind CSS** is used for styling, allowing for rapid, utility-first design that matches the Figma mockups.

-   **Backend**: **Supabase** serves as the backend, providing a PostgreSQL database, authentication, and auto-generated APIs. The local development setup is managed via the Supabase CLI and Docker, ensuring a consistent and reproducible environment.

-   **State Management**: Local component state (`useState`) is used to manage the flow within the cancellation modal. For navigation between steps, the URL is used as the source of truth (`useSearchParams`), which makes each step in the flow bookmarkable and shareable.

-   **API Layer**: A dedicated API route (`/api/cancellation`) was created to handle all form submissions. This centralizes the backend logic and allows for robust server-side validation, sanitization, and security checks.

---

## 3. Security Implementation

Security was a top priority. The application includes multiple layers of protection to ensure data integrity and user privacy.

-   **Row-Level Security (RLS)**: Supabase's RLS is enabled on all tables. Policies are configured to ensure that users can only access and modify their own data.

-   **Input Validation & Sanitization**: All user input is validated on the server-side using **Zod**, a TypeScript-first schema validation library. This prevents invalid or malicious data from ever reaching the database. Additionally, inputs are sanitized to strip out any potentially harmful HTML or script tags.

-   **CSRF Protection**: The application is protected against Cross-Site Request Forgery (CSRF) attacks. CSRF tokens are generated on the server, sent to the client, and then included in all subsequent API requests to verify their authenticity.

-   **Security Headers**: A middleware is used to add important security headers to all responses, including a Content Security Policy (CSP), X-XSS-Protection, and X-Frame-Options. This helps to mitigate a wide range of common web vulnerabilities.

-   **Rate Limiting**: The API has a simple rate-limiting mechanism to prevent abuse and ensure service availability.

---

## 4. A/B Testing Approach

The A/B testing for the downsell offer is implemented with a deterministic, 50/50 split.

-   **Deterministic Assignment**: The user's variant (`A` or `B`) is determined by a SHA-256 hash of their user ID. This ensures that a user is always assigned to the same group, providing a consistent experience across sessions.

-   **Persistence**: The assigned variant is saved to the `cancellations` table in the database as soon as the user enters the "still looking" flow. This ensures that the assignment is permanent and can be used for future analysis.

-   **Implementation**:
    -   **Variant A**: The user is not shown the downsell offer and proceeds directly to the cancellation reason survey.
    -   **Variant B**: The user is presented with a "$10 off" offer. If they accept, the flow ends. If they decline, they continue to the cancellation reason survey.

This approach ensures a fair and consistent A/B test that can be reliably measured and analyzed.
