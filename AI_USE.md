# AI USAGE DISCLOSURE — THE LIVING CITY

This document provides a transparent disclosure of how AI tools were used during the planning, development, testing, and documentation of **THE LIVING CITY**.

## Tools Used

1. **Google Antigravity**
2. **ChatGPT**

---

## Google Antigravity

Google Antigravity was used inside the local project workspace to assist with:

- **Repository Inspection:** Analyzing the starter structure, `server/index.js` simulation behavior, API endpoints, and `package.json` configurations.
- **Frontend Architecture:** Structuring modular React components, custom polling hooks (`useCity`, `useEvents`, `useCityHistory`), Fetch API client (`cityApi.js`), and utility helpers.
- **UI/UX Development:** Authoring the dark command-centre CSS token system, responsive layouts, accessible drawer/filter interactions, and Recharts analytics views.
- **3D Visualization & Three.js Implementation:** Building the interactive 3D Digital Twin (`CityDigitalTwin`, `CityScene`, `DistrictZone`, `DistrictModels`, `TrafficVehicles`, `PollutionLayer`) using Three.js, React Three Fiber, and `@react-three/drei`.
- **Animations:** Implementing `useFrame`-interpolated building illumination, instanced vehicle movement, localized pollution haze/particles, and Green Zone environmental motion.
- **API Integration & Debugging:** Diagnosing and resolving issues such as the missing `/favicon.ico` 404 console error and verifying live API state synchronization.
- **Testing Automation:** Running Playwright browser checks, network/console inspections, disconnection/reconnection checks, and `vite build` verification.
- **Documentation Generation:** Drafting and updating `README.md`, `screenshots/README.md`, and `AI_USE.md`.

---

## ChatGPT

ChatGPT was used as an engineering sounding board to assist with:

- **Project Planning:** Organizing feature milestones and prioritizing core telemetry requirements before 3D enhancements.
- **Technical Guidance & Architecture Discussions:** Evaluating polling strategies, state separation, and Three.js / React Three Fiber component boundaries.
- **Prompt Development:** Refining structured engineering and QA prompts used to guide implementation and audit passes.
- **Debugging Guidance & Code Explanation:** Reviewing React hook lifecycle behavior, interval cleanup patterns, and error-handling flows.
- **Testing Strategy & Documentation Planning:** Structuring the 20-point functionality audit, V2 3D verification checklist, and GitHub README outline.

---

## Human Contribution

The developer directed and owned the engineering process throughout the project:

- Defining the product requirements, visual direction, and functional scope.
- Directing the development workflow across initial build, functionality audit, 3D upgrade, and QA phases.
- Selecting architectural and design approaches (including preserving the existing dashboard identity when adding the 3D Digital Twin).
- Reviewing generated implementations and inspecting files before accepting changes.
- Running and inspecting the application locally against the live backend.
- Testing backend functionality, error states, and active event resolution.
- Evaluating QA outputs and deciding which changes to accept.

---

## Existing Backend Attribution

The original Node.js simulation backend (`server/index.js`) was supplied by **CodeChef VIT** as part of the `living-city-starter` repository.

- The backend was preserved **without modification**.
- The frontend (`client/`) and project documentation were developed as the main implementation of this assignment.

---

## Verification

All AI-generated suggestions and code were subject to developer review and live verification:

- Not every line was manually written, and not every generated suggestion was accepted without review.
- Verification results reported in `README.md` reflect actual observed runs against `server/index.js` and `npm run build`, including explicitly marking **In-Flight Button Lock** as `NOT TESTED` under artificial network throttling.

---

## Transparency

This project represents a human-guided, AI-assisted engineering workflow. AI tools supported implementation and problem-solving, while the developer directed the project, reviewed the implementation and verified the application.
