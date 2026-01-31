# Aapda Setu - Project Structure Report

This document provides a detailed explanation of the folder structure and key files in the **Aapda Setu** application.

## 1. Root Directory (Configuration)
These files sit at the base of the project and handle global configuration.

- **`package.json`**: Defines the project dependencies (Next.js, React, Tailwind, Genkit, Firebase, etc.) and scripts (`npm run dev`, `npm run build`).
- **`next.config.mjs`**: Configuration for the Next.js framework.
- **`tsconfig.json`**: Configuration for TypeScript compliance and paths.
- **`tailwind.config.ts`**: Configuration for Tailwind CSS styling, including custom colors, fonts, and animations.
- **`postcss.config.mjs`**: CSS processing configuration (required for Tailwind).
- **`.env.local`**: Stores environment variables (e.g., API keys, Firebase config). **Note:** This file is not committed to git for security.

## 2. Source Code (`src/`)
The core application logic lives here.

### 2.1. `src/ai` (Artificial Intelligence)
Contains logic for the AI integration using **Genkit**.
- **`genkit.ts`**: Initializes the Genkit instance with Google AI (Gemini) plugins.
- **`dev.ts`**: Script for running Genkit tools in development.
- **`flows/`**: Directory for AI workflows.
    - `chatbot-flow.ts` (implied): Defines how the chatbot processes user queries.

### 2.2. `src/app` (Application Routes)
Follows the **Next.js App Router** structure. Each folder represents a URL route.
- **`layout.tsx`**: Defines the global UI shell (navbar, footer, fonts) wrapping all pages.
- **`page.tsx`**: The Homepage (Dashboard) content.
- **`globals.css`**: Global CSS styles and Tailwind directives.
- **`alerts/`**: The Live Alerts page (`/alerts`).
- **`reports/`**: The Incident Reporting wizard (`/reports`).
- **`map/`**: The Interactive Map page (`/map`).
    - Uses a dynamic import for the map component to handle SSR.
- **`analytics/`**: The Data & Insights page (`/analytics`).
    - Uses a dynamic import for charts to handle SSR.
- **`users/`**: The User Management page (`/users`).
- **`settings/`**: The Application Settings page (`/settings`).
- **`chatbot/`**: Likely a dedicated route for the AI assistant interface.
- **`test/`**: A debugging page used to verify routing and component isolation.

### 2.3. `src/components` (UI Components)
Reusable User Interface elements.
- **`ui/`**: Contains core primitive components (likely from shadcn/ui) such as `Button`, `Card`, `Input`, `Sheet`, `Select`, `Table`, etc.
- **`MapComponent.tsx`**: The Logic-heavy component rendering the MapLibre map, geolocation, and markers. Extracted to allow client-side only rendering.
- **`AnalyticsCharts.tsx`**: The component rendering Recharts graphs. Extracted to allow client-side only rendering.
- **`FirebaseErrorListener.tsx`**: A utility component likely used to listen for and display global Firebase errors.

### 2.4. `src/firebase` (Backend Integration)
Handles connection to Google Firebase services (Auth, Firestore, Storage).
- **`auth/`**: Authentication logic.
- **`firestore/`**: Database logic.
- **`config.ts`**: Firebase strict configuration keys.
- **`provider.tsx`**: The React Context Provider that wraps the app to give access to Firebase instances.
- **`errors.ts`**: Custom error classes for handling Firebase exceptions.

### 2.5. `src/hooks` (Custom React Hooks)
Reusable logic functions.
- **`use-toast.ts`**: Provides the `toast()` function for showing notification popups.
- **`use-mobile.tsx`**: Detects if the user is on a mobile device for responsive logic.

### 2.6. `src/lib` (Utilities)
Helper functions and constants.
- **`utils.ts`**: General helper functions (likely class name merging with `cn`).
- **`chatbot-knowledge.json`**: Static data/knowledge base for the chatbot.
- **`placeholder-images.ts`**: Constants for placeholder image URLs.

---

## Key Concepts & "Special Points"

1.  **Server-Side Rendering (SSR) Handling**:
    - The **Map** and **Analytics** pages use `next/dynamic` with `{ ssr: false }`. This is a crucial pattern in Next.js when using libraries that rely on browser-specific APIs (like `window` or `document`) which don't exist on the server.

2.  **Client-Side "Mount" Checks**:
    - Pages like **Users** and **Settings** use a `isMounted` state pattern (`useState` + `useEffect`). This prevents "Hydration Errors" where the server-rendered HTML doesn't match the client's initial render (often caused by browser extensions or dynamic data).

3.  **App/Page Architecture**:
    - The project isolates "Page" logic (routing/metadata) from "Component" logic (interactivity). `src/app/map/page.tsx` is just a shell that loads `src/components/MapComponent.tsx` on the client.

4.  **AI Integration**:
    - The `src/ai` folder separates the Generative AI logic from the UI, making it modular and easier to test or swap models.
