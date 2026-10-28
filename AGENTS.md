<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Creating and Registering Components

When adding a new component to this codebase, follow these rules:

1. **Component File**:
   - Save UI library components under `components/ui/[ComponentName].tsx`.
   - Save site-specific components (e.g., used only for the landing page/website) under `components/site/[ComponentName].tsx`.
   - Ensure the component utilizes the `cn` utility from `lib/utils.ts` for class merging and styling.
   - Make sure the component is fully customizable using props (e.g., data arrays, classNames, optional toggles) rather than hardcoded values.
   - Document all props using JSDoc comments (`/** ... */`) directly in the component's TypeScript interface. These descriptions must be comprehensive and match the descriptions placed in `lib/registry.ts`.
   - always use "motion/react" never use "framer-motion"
   - Remove any incorrect, placeholder, or temporary comments.
   - You **MUST** ask the user to enter their name and social link (e.g., X profile URL), and then append the following Great UI disclaimer block (with their details dynamically filled in, defaulting to "Saurabh Sharma" and "https://x.com/srbh_here" if not specified) at the end of the file:
     ```typescript
     /**
      * Great UI Component
      *
      * Built with React, TypeScript, Tailwind CSS, and Framer Motion.
      * Designed to be accessible, customizable, and production-ready.
      *
      * Website: https://great-ui.com
      * GitHub: https://github.com/Saurabh-2607/GreatUI
      * X (Great UI): https://x.com/GreatUIHQ
      *
      * Released under the Great UI Custom License Agreement.
      * Contributions, issues, and feature requests are always welcome.
      *
      * Author: [User's Name] (Default: Saurabh Sharma)
      * X: [User's Social Link] (Default: https://x.com/srbh_here)
      */
     ```

2. **Preview File**:
   - Save the preview file under `components/site/previews/[ComponentName]Preview.tsx`.
   - The preview file should demonstrate how the component works.

3. **Image & Preview Assets**:
   - **Component Media (ImageKit)**:
     - ImageKit must ONLY be used for media assets rendered directly inside the component itself (e.g. avatars, sample photos, backgrounds).
     - Any assets uploaded to ImageKit MUST strictly be in `.webp` or `.webm` format. Do not upload other formats.
     - Upload component assets using the ImageKit helper script:
       ```bash
       node scripts/upload-imagekit.js <file_path.webp|file_path.webm>
       ```
     - Use the returned ImageKit public URLs in your component code. Do NOT use external third-party URLs.
   - **Component Preview Files (`public/previews/`)**:
     - Do NOT upload preview files to ImageKit. All component previews must be saved locally inside the `public/previews/` directory.
     - Preview files must strictly be stored in `.webm` (for videos/animations) and `.webp` (for poster/thumbnail images).
     - **Conversion Workflow**:
       1. Never convert or modify files in the original source folder. Always copy the raw preview file (e.g. `.mp4`) directly into `public/previews/` first.
       2. Inside `public/previews/`, convert the copied file into `.webm` and `.webp` formats (e.g. using `ffmpeg`).
       3. Delete the raw `.mp4` from `public/previews/` after conversion so only `.webm` and `.webp` remain in the directory.

4. **Registry Update**:
   - Register the component in `lib/registry.ts`.
   - Add a new object representing the component to the `components` array:
     ```typescript
     {
       slug: "component-slug",
       name: "ComponentName",
       description: "A description of what the component does.",
       interactionType: "Details of animations or interactions.",
       dependencies: [], // e.g. ["motion"] for Framer Motion, or ["lucide"] for Lucide
       previewFile: "ComponentNamePreview",
       previewImage: "/imaegpath.png",
       props: [
         {
           name: "propName",
           type: ["string", "number", etc.],
           description: "Description of the prop.",
           default: "default-value", // optional
           customizable: false // optional (set to false to hide from the interactive Props Customizer panel)
         }
       ]
     }
     ```

5. **Changelog Update**:
   - Update `lib/changelog.ts`.
   - Prepend a new entry (or update the latest entry if it's the same date) detailing the addition or modification of the component in the following format:
     ```typescript
     {
       date: "Month Day, Year",
       features: [
         "Added [ComponentName](/components/component-slug) component featuring...",
       ],
     }
     ```

6. **Component Showcase & Interaction Simulation**:
   When featuring a component inside the landing page showcase (`components/site/ComponentShowcase.tsx`), follow these guidelines:

   - **Showcase as an Isolated Sandbox**:
     - The showcase stage (`stageRef`) is an isolated sandbox. Only user interactions _inside_ the stage sandbox should interrupt the autoplay simulation. Do **NOT** attach global window pointer listeners or outer wrapper listeners that trigger interrupts when the user moves their cursor elsewhere on the page.
     - Move `onPointerEnter` and `onPointerLeave` directly to the `stageRef` element so external scrolling or hovering does not kill the simulation.

   - **Simulation Types**:
     1. _Discrete Step Simulation_ (`COMPONENT_SCRIPTS`):
        - Best for components with discrete interactions like clicks, tabs, toggles, or accordion expansions.
        - Steps support `selector`, `action` (`"click" | "hover" | "unhover"`), `duration`, `wait`, and relative offsets (`relX`, `relY`).
     2. _Continuous / Frame-by-Frame Fluid Simulation_ (`requestAnimationFrame`):
        - Best for physics-based, fluid, or continuous cursor-tracking components (e.g. `FluidAppDock`, magnetic buttons, fluid waves, canvas scrubbers).
        - Use `requestAnimationFrame` with `durationMs: 0` on the simulated cursor for 60/120fps motion without CSS transition lag.
        - Drive coordinates across the component endpoints back and forth in a continuous loop without abrupt stops or auto-advancing away while viewing.
     3. _Relative Canvas / Direct Node Simulation_:
        - For canvas or SVG-heavy components (like `PixelToAsciiImage`), use normalized relative coordinates (`relX`, `relY`) mapped to the stage bounding rect.

   - **Preventing Stuck / Frozen Hover States**:
     - **Do NOT modify library components** (`components/ui/[ComponentName].tsx`) with custom events or window listeners just to serve the showcase. Keep the UI component code pristine and production-ready.
     - Synthetic `mouseleave` DOM events dispatched with `bubbles: false` or without `relatedTarget` do not get processed by React's root event system and will fail to trigger `onMouseLeave`.
     - To reset components cleanly on interrupt or cleanup, read the node's React props via `__reactProps$...` and call `onMouseLeave` directly:
       ```typescript
       const dock = stage.querySelector("svg.pointer-events-none")
         ?.parentElement as (HTMLElement & Record<string, unknown>) | null;
       const propKey = Object.keys(dock || {}).find((k) =>
         k.startsWith("__reactProps"),
       );
       if (propKey && dock) {
         (dock[propKey] as ComponentPropsCarrier)?.onMouseLeave?.();
       }
       ```
     - Always clean up active tooltips or child hover states by calling their respective `onMouseLeave` handlers upon interruption or unmount.

   - **TypeScript & ESLint Best Practices for Showcase**:
     - **Never use `any`**: Explicitly type React prop carriers with an interface (e.g. `ComponentPropsCarrier` with optional handlers and `[key: string]: unknown`). Indexing with `find()` keys must verify the key exists (`if (k)`) before indexing to avoid `TS2538: Type 'undefined' cannot be used as an index type`.
     - **Ref Cleanup**: To avoid `react-hooks/exhaustive-deps` warnings, copy `stageRef.current` to a local variable at the start of the effect (e.g. `const currentStageAtMount = stageRef.current;`) and use that variable in the cleanup return function.
     - **Hook Dependencies**: Wrap helper reset functions in `useCallback` and include them in the `useEffect` dependency array.
