<h1>Chirper - frontend</h1>

<h2>Table of contents</h2>
<ul>
    <li>Overview</li>
    <li>Tech stack</li>
    <li>Key features</li>
    <li>Project structure</li>
    <li>Installation</li>
    <li>Future improvements</li>
</ul>

<h3>Overview</h3>
<p>Chirper is a full-stack web application inspired by social media platforms, allowing users to create, view, edit and delete short-form posts (Chirps). This repository contains the frontend application, built with Next.js, React and TypeScript, with Tailwind CSS for styling and Motion for animations. It uses a decoupled architecture, communicating with a separate Laravel REST API backend to manage application data and user authentication. The application incorporates server-side rendering, client-side interactivity and cookie-based authentication using Laravel Sanctum. It also places an emphasis on responsive design, accessibility, form validation and user experience. The project was developed to explore modern full-stack web development practices, including API integration, authentication, component-based architecture and accessible interactive interfaces.</p>

<h3>Tech stack</h3>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?logo=zod&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-0055FF?logo=framer&logoColor=white)
![VS Code](https://img.shields.io/badge/VS%20Code-007ACC?logo=visualstudiocode&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)

<h3>Key features</h3>
<h3>Next.js (Version 15)</h3>
<ul>
    <li><p><strong>App router - </strong>Implemented file-system-based routing using the src/app directory, including dynamic routes for individual Chirps and nested edit pages.</p></li>
    <li><p><strong>Layouts - </strong>Utilised a root layout to provide shared application structure, including the header, footer and authentication context across routes.</p></li>
    <li><p><strong>Server and Client Components - </strong>Used Server Components for server-side data fetching and rendering, and Client Components for interactive features, state management and browser APIs.</p></li>
    <li><p><strong>Error handling - </strong>Implemented global and nested error.tsx boundaries to handle route-level errors and provide recovery options.</p></li>
    <li><p><strong>Loading UI - </strong>Used global and nested loading.tsx files to provide route-level loading interfaces through React Suspense.</p></li>
    <li><p><strong>Not found handing - </strong>Implemented global and nested not-found.tsx pages, including contextual handling of missing Chirps and unauthorised access to edit routes.</p></li>
    <li><p><strong>Dynamic route parameters - </strong>Used dynamic segments and asynchronous route parameters to retrieve individual Chirps and their associated data.</p></li>
    <li><p><strong>Server-side data fetching - </strong>Retrieved Chirp data directly from the Laravel API using server-side fetch(), with caching disabled to ensure up-to-date content.</p></li>
    <li><p><strong>Navigation - </strong>Used Next.js Link for client-side navigation and useRouter for programmatic navigation following actions such as authentication and Chirp creation.</p></li>
    <li><p><strong>Image optimisation - </strong>Utilised Next.js’s built‑in, performance‑optimised image component that automatically handles sizing, formats, lazy loading, and layout stability</p></li>
</ul>


<h3>Typescript</h3>
<ul>
  <li><p><strong>Type asias - </strong>Created reusable type aliases for application data, including Chirp, ChirpUser and User, ensuring consistent data structures throughout the application.</p></li>
  <li><p><strong>Component Props - </strong>Defined explicit prop types for React components to ensure type-safe communication and data passing between components.</p></li>
  <li><p><strong>API Response Typing - </strong>Defined interfaces and type aliases for Laravel API responses, including individual Chirps, paginated collections and authenticated user data.</p></li>
  <li><p><strong>Function params & returns - </strong>Used explicit parameter and return types for functions, asynchronous operations and event handlers to improve type safety and code clarity.</p></li>
  <li><p><strong>Generics - </strong>Utilised generic React hooks, including useState, useRef and useCallback, with explicit type arguments to maintain type safety when managing state, DOM references and callbacks.</p></li>
  <li><p><strong>Union and Nullable Types - </strong>Used union types and null handling to represent optional data and application states, including authenticated users, form errors and API responses.</p></li>
  <li><p><strong>Type Inference - </strong>Used TypeScript's type inference alongside explicit annotations to reduce unnecessary duplication while maintaining clear and reliable types.</p></li>
  <li><p><strong>Utility Types - </strong>Applied built-in utility types such as Partial, Record and keyof to construct flexible form validation error types based on existing data structures.</p></li>
  <li><p><strong>Type-Only Imports - </strong>Used type-only imports to separate compile-time type dependencies from runtime JavaScript imports.</p></li>
  <li><p><strong>Type-Safe Asynchronous Operations - </strong>Defined Promise return types and typed API response data to improve reliability when working with asynchronous fetch requests.</p></li>
</ul>


<h3>React</h3>
<ul>
  <li><p><strong>Reusable Components - </strong>Built reusable, modular components including Chirp, ChirpActions, Navigation and form components to promote maintainability and separation of concerns.</p></li> 
  <li><p><strong>Component Composition - </strong>Composed complex interfaces from smaller components and used props to pass data between parent and child components.</p></li>
  <li><p><strong>Context API - </strong>Implemented React Context to manage global authentication state, providing user information and authentication methods throughout the application.</p></li>
  <li><p><strong>State Management - </strong>Used the useState hook to manage component state, including form inputs, validation errors, loading states and interactive navigation.</p></li>
  <li><p><strong>Avoiding state mutation - </strong>Used state immutability patterns when updating arrays and objects</p></li>
  <li><p><strong>UseEffect Management - </strong>Used useEffect to handle side effects such as retrieving the authenticated user on initial load and managing focus after form submissions.</p></li>
  <li><p><strong>Custom and Built-in Hooks - </strong>Utilised useContext, useState, useEffect, useRef and useCallback to manage state, access shared context, reference DOM elements and optimise callback functions.</p></li>
  <li><p><strong>Form Handling - </strong>Implemented controlled forms using React state and event handlers to manage user input, submission, validation feedback and loading states.</p></li>
  <li><p><strong>DOM Interaction and Accessibility - </strong>Used useRef and effect hooks for programmatic focus management, focus restoration, keyboard navigation and focus trapping within the mobile navigation menu.</p></li>
  <li><p><strong>Conditional Rendering - </strong>Used conditional rendering to display authentication-dependent navigation, Chirp actions, validation feedback and loading interfaces.</p></li>
  <li><p><strong>Event Handling - </strong>Implemented event handlers for form submissions, user interactions, navigation controls and CRUD operations.</p></li>
</ul>

<h3>Zod</h3>
<ul>
  <li><p><strong>Schema-Based Validation - </strong>Created reusable Zod validation schemas to define validation rules for user registration, login and Chirp forms, ensuring consistent input validation across the application.</p></li>
  <li><p><strong>Runtime Validation - </strong>Used Zod to validate form data at runtime with safeParse() before submitting requests to the Laravel API, helping prevent invalid data from being sent to the backend.</p></li>
  <li><p><strong>Validation Error Handling - </strong>Processed Zod validation errors to identify invalid fields and display appropriate, field-specific feedback to users.</p></li>
  <li><p><strong>TypeScript Integration - </strong>Integrated Zod with TypeScript using inferred types from validation schemas, reducing duplicated type definitions and keeping form data types aligned with validation rules.</p></li>
</ul>

<h3>Tailwind (Version 4)</h3>
<ul>
  <li><p><strong>Themes - </strong>Defined custom tailwind theme variables in the global.css file making use of the new theme API and showing awareness of scoping rules.</p></li>
  <li><p><strong>Fonts - </strong>Ability to define the custom Google font tokens mapping them in to the HTML layer</p></li>
  <li><p><strong>Auto-generation of classes - </strong> Demonstrating an understanding of how tailwind auto-generates utility classes (e.g. defining --color-brand-900 generates text-brand-900, bg-brand-900 etc).</p></li>
  <li><p><strong>Custom tokens - </strong>Generated a custom colour palatte using themes to reflect business branding.</p></li>
  <li><p><strong>Scalable architecture - </strong>Split layouts, typography or components in to seperate imported css modules for clarity.</p></li>
  <li><p><strong>Layer system - </strong>Demonstrates an understanding of how base and components differ in purpose and cascade.</p></li>
  <li><p><strong>Reusable classes - </strong>Where tailwind utility classes are used repeatedly, custom component classes are created to keep code DRY.</p></li>
  <li><p><strong>Responsive utilities - </strong>Ensuring a responsive layout and appearance with breakpoint classes.</p></li>
  <li><p><strong>Interactive and accessible states - </strong>Use of tailwind psuedo classes to control hover or focus states for elements.</p></li>
  <li><p><strong>Animation - </strong>Utilising tailwinds linear spin animation for loading effect.</p></li>
</ul>

<h3>Motion</h3>
<ul>
  <li><p><strong>Variants - </strong>Defining motion variants for nested parent and child components.</p></li>
  <li><p><strong>Animation states - </strong>Defined hidden and visible states to control elements visibility.</p></li>
  <li><p><strong>Loading - </strong>Defined animations which triggered on page load (animate).</p></li>
  <li><p><strong>Scrolling - </strong>Defined animations which are triggered when the user scrolls to a specific point of a page (whileInView) for mobile views.</p></li>
  <li><p><strong>Timing - </strong>Controlled the time it takes for an animation to complete and demonstrated the use of staggerChildren to vary initial animation states for multiple child elements in nested animations.</p></li>
</ul>


<h3>Project structure</h3>
<p>The project structure highlights the architectural approach, folder organisation, and naming conventions that support a scalable and maintainable codebase.</p>

<details>
<summary>src</summary>

- public
  - chirperLogo.jpg
  - ...
- app
  - chirps
    - [chirpId]
        - edit
            - page.tsx
        - error.tsx
        - not-found.tsx
        - page.tsx
    - create
        - page.tsx
  - login
    - page.tsx
  - register
    - page.tsx
  - globals.css
  - layout.tsx
  - loading.tsx
  - not-found.tsx
  - page.tsx
- components
  - chirp-feed
    - chirp.tsx
    - ...
  - Header.tsx
  - ...
- context
  - AuthContext.tsx
- lib
  - api.ts
  - ...
- styles
  - components
    - button.css
    - ...
  - layout
    - container.css
  - typography
    - base.css
- types
  - user.ts

</details>

<h3>Set up & Installation</h3>
<p>To clone and start the project open a command line terminal and run the following commands in the order provided:</p>
<ol>
  <li>git clone https://github.com/NorthernWolf22/chirper-fe.git</li>
  <li>cd chirper-fe</li>
  <li>npm install</li>
  <li>npm run dev</li>
</ol>

<h3>Future improvements</h3>
<ul>
  <li>Replace the default Next.js favicon with the chirper bird icon</li>
</ul>