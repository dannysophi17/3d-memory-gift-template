# Architecture

## Project structure

```text
3d-memory-gift-template/
├── public/
│   ├── audio/                 # Optional music and sound assets
│   ├── models/                # Optional custom GLB/GLTF gift models
│   ├── photos/                # User memory photos
│   └── video/                 # Optional bonus videos
│
├── src/
│   ├── app/                   # Next.js App Router entry points and global styles
│   │
│   ├── components/
│   │   ├── scene/             # Reusable React Three Fiber scene objects
│   │   ├── stages/            # Complete phases of the interactive experience
│   │   └── ui/                # DOM overlays, controls, HUD and transitions
│   │
│   ├── config/
│   │   ├── bonus.config.ts    # Optional bonus content
│   │   ├── experience.config.ts
│   │   ├── gift.config.ts
│   │   └── stages.config.ts
│   │
│   ├── data/
│   │   └── memories.ts        # Customizable memory collections
│   │
│   ├── lib/                   # Rendering, texture, audio and utility helpers
│   │
│   ├── store/
│   │   ├── useExperienceStore.ts
│   │   └── useExperienceStore.test.ts
│   │
│   └── types/
│       └── experience.ts      # Shared TypeScript contracts
│
├── .editorconfig
├── .gitignore
├── .nvmrc
├── .prettierignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── prettier.config.mjs
├── tsconfig.json
├── vitest.config.mts
└── README.md
```

---

## Architecture overview

The project separates customizable content from the internal 3D experience engine.

```text
User content
    │
    ├── experience.config.ts
    ├── gift.config.ts
    ├── bonus.config.ts
    ├── memories.ts
    └── public assets
            │
            ▼
Configuration layer
            │
            ▼
Experience stages
            │
            ▼
Scene components + UI
            │
            ▼
Zustand state
            │
            ▼
React Three Fiber / Three.js
```

This separation is intentional.

Someone using the template should be able to personalize the experience without editing the rendering engine or state-management implementation.

### Content layer

Files intended for regular customization:

```text
src/config/
src/data/
public/
```

These define:

- recipient-facing text;
- memories;
- photos;
- final gift;
- optional bonus content;
- scene-level configuration.

### Experience layer

The `stages/` directory represents the major phases of the experience.

```text
IntroStage
    ↓
SpaceStage
    ↓
StarExploreStage
    ↓
GiftRevealStage
```

`StageRenderer.tsx` selects which stage should currently be rendered based on the application state.

### Scene layer

The `scene/` directory contains reusable 3D objects such as:

- the spaceship;
- stars;
- sun;
- gift objects;
- custom or procedural gift models.

These components focus on rendering and animation rather than application flow.

### UI layer

The `ui/` directory contains browser-based overlays and controls that sit above the WebGL scene.

Examples include:

- introductory interface;
- memory navigation;
- HUD elements;
- sound controls;
- gift interface;
- bonus content;
- visual transitions.

### State layer

Experience progression is managed with Zustand.

The store tracks state such as:

- current experience phase;
- visited memory stars;
- current star;
- viewed photos;
- ship navigation;
- final gift state;
- sound preferences;
- optional bonus content state.

Keeping this state outside individual scene components prevents experience logic from becoming tightly coupled to Three.js rendering code.

---

## Design decisions

### Configuration over hardcoded content

User-facing content is centralized in configuration and data files instead of being embedded throughout React components.

This makes the project easier to:

- reuse;
- document;
- test;
- maintain;
- turn into a GitHub template.

### No backend required

The entire experience runs in the browser.

There is no:

- database;
- authentication system;
- API;
- server-side storage requirement.

This keeps the template easy to deploy and inexpensive to host.

### Procedural fallbacks

The template provides fallbacks for assets that users may not have yet.

#### Missing photos

If a configured memory image cannot be found, the app generates a placeholder texture automatically.

#### Missing custom gift model

If no custom GLB/GLTF model is configured, the app renders a built-in procedural 3D gift.

If a configured custom model fails to load, the same fallback is used.

This allows a fresh clone of the repository to remain functional before customization.

### Optional features stay optional

Bonus videos and custom 3D models are not required for the core experience.

Features that are disabled in configuration are also hidden from the interface instead of leaving inactive controls behind.

---

## Image loading strategy

Memory images are resolved dynamically.

For an extensionless source such as:

```text
/photos/memory1-1
```

the loader tries supported formats automatically.

The image loader also:

- caches loaded textures;
- avoids loading the same image repeatedly;
- downsizes oversized images before uploading them to the GPU;
- preserves image aspect ratios;
- generates a placeholder when no matching file exists;
- preloads images with limited concurrency.

This helps keep memory transitions responsive while avoiding unnecessary GPU memory usage.

---

## Custom 3D model strategy

Custom gift models use GLB or GLTF assets.

When a model is configured, the template:

1. loads the model;
2. clones the cached scene;
3. calculates its bounding box;
4. determines its largest dimension;
5. normalizes the model scale;
6. centers it inside the reveal scene;
7. temporarily replaces its materials with a mystery appearance;
8. restores the original materials when the gift is revealed.

This reduces the amount of manual Three.js adjustment required when replacing one model with another.

---
