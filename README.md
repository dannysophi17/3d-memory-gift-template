# 3D Memory Gift Template

[![CI](https://github.com/dannysophi17/3d-memory-gift-template/actions/workflows/ci.yml/badge.svg)](https://github.com/dannysophi17/3d-memory-gift-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A customizable interactive 3D experience for creating digital memory gifts, birthday surprises, anniversaries, or other meaningful moments.

Built with Next.js, React Three Fiber, Three.js, and Zustand.

The template lets someone explore a small 3D universe, visit memory stars, discover photos, unlock a final surprise, and optionally add custom 3D models, audio, or bonus videos.

No Three.js knowledge is required for basic customization.

**[Live Demo](https://3d-memory-gift-template.vercel.app/)** · **[Use this template](https://github.com/dannysophi17/3d-memory-gift-template/generate)**

![3D Memory Gift Template space experience](docs/assets/demo-space.png)

---

## About the project

3D Memory Gift Template is an open-source starter for building personalized interactive gifts in the browser.

Instead of creating a traditional slideshow or static photo gallery, memories are presented as part of a small explorable 3D experience.

The default flow includes:

1. An introductory letter
2. A launch sequence
3. A navigable space scene
4. Sequential memory stars
5. Interactive photo collections
6. A locked final gift
7. A 3D reveal sequence
8. Optional bonus content
9. Free exploration after completion

The project is designed so that most personalization happens through configuration files and assets rather than by editing the 3D engine.

---

## Features

- Interactive 3D experience rendered in the browser
- Sequential memory progression
- Multiple customizable memory collections
- Interactive photo viewer
- Automatic image format resolution
- Procedural placeholders for missing photos
- Final unlockable gift experience
- Built-in procedural 3D gift
- Optional custom GLB/GLTF gift model
- Automatic custom-model centering and scaling
- Mystery silhouette before the final reveal
- Optional bonus video area
- Sound controls and audio support
- Responsive scene behavior
- Client-side state management
- Type-safe configuration with TypeScript
- Automated tests with Vitest
- ESLint and Prettier configuration
- No backend or database required

---

## Tech stack

| Technology                 | Purpose                     |
| -------------------------- | --------------------------- |
| Next.js                    | Application framework       |
| React                      | User interface              |
| TypeScript                 | Type safety                 |
| Three.js                   | 3D rendering engine         |
| React Three Fiber          | React renderer for Three.js |
| Drei                       | React Three Fiber helpers   |
| React Three Postprocessing | Visual effects              |
| Zustand                    | Experience state management |
| Tailwind CSS               | Styling foundation          |
| Vitest                     | Automated testing           |
| Testing Library            | UI testing utilities        |
| ESLint                     | Static analysis             |
| Prettier                   | Code formatting             |

---

## Requirements

Before starting, make sure you have:

- Node.js 20.9 or newer
- npm
- Git

Node.js 24 is the recommended development version and is declared in `.nvmrc`.

If you use `nvm`:

```bash
nvm use
```

If Node.js 24 is not installed yet:

```bash
nvm install 24
nvm use 24
```

Using `nvm` is optional.

---

## Quick start

### 1. Get the project

Once this repository is configured as a GitHub template, you can select:

```text
Use this template → Create a new repository
```

Alternatively, clone the repository directly:

```bash
git clone https://github.com/dannysophi17/3d-memory-gift-template.git
cd 3d-memory-gift-template
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The application works immediately, even without custom photos or a custom 3D model.

Missing memory photos are replaced automatically with generated placeholders.

---

## Available commands

| Command                | Description                                                         |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run dev`          | Start the local development server                                  |
| `npm run build`        | Create a production build                                           |
| `npm run start`        | Run the production build                                            |
| `npm run typecheck`    | Generate Next.js route types and validate TypeScript                |
| `npm run test`         | Run the automated test suite                                        |
| `npm run test:watch`   | Run tests in watch mode                                             |
| `npm run lint`         | Run ESLint                                                          |
| `npm run lint:fix`     | Automatically fix supported lint issues                             |
| `npm run format`       | Format the project with Prettier                                    |
| `npm run format:check` | Check formatting without modifying files                            |
| `npm run check`        | Run typecheck, tests, lint, formatting checks, and production build |

Before submitting changes or deploying the project, run:

```bash
npm run check
```

---

## Customize the experience

The template is designed so that most personalization happens through configuration files and assets rather than inside the Three.js rendering code.

The most common customization points are:

| What you want to change        | Location                          |
| ------------------------------ | --------------------------------- |
| Recipient and experience text  | `src/config/experience.config.ts` |
| Memories and photo collections | `src/data/memories.ts`            |
| Final gift                     | `src/config/gift.config.ts`       |
| Optional bonus content         | `src/config/bonus.config.ts`      |
| Scene positions                | `src/config/stages.config.ts`     |
| Photos                         | `public/photos/`                  |
| 3D models                      | `public/models/`                  |
| Videos                         | `public/video/`                   |
| Audio                          | `public/audio/`                   |

For examples and the complete customization workflow, see the [Customization Guide](docs/customization.md).

---

## Architecture

The project separates user content from the internal experience engine.

```text
Configuration + assets
        ↓
Experience stages
        ↓
Scene components + UI
        ↓
Zustand state
        ↓
React Three Fiber / Three.js
```

This allows the experience to be personalized without requiring changes to most of the rendering or state-management code.

For the project structure, design decisions, loading strategies, and internal architecture, see the [Architecture Guide](docs/architecture.md).

---

## Documentation

| Guide                                      | Description                                                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| [Customization](docs/customization.md)     | Configure messages, memories, photos, gifts, models, bonus content, audio, and scene positions  |
| [Architecture](docs/architecture.md)       | Understand the project structure, experience layers, state management, and rendering strategies |
| [Deployment](docs/deployment.md)           | Prepare, deploy, and verify the application in production                                       |
| [Troubleshooting](docs/troubleshooting.md) | Diagnose common development, asset, rendering, and deployment problems                          |

## Code quality

The project includes automated tools for maintaining code quality.

### TypeScript

Type checking runs with:

```bash
npm run typecheck
```

The command first generates Next.js route types and then runs:

```text
tsc --noEmit
```

### ESLint

Static analysis:

```bash
npm run lint
```

Automatic fixes when supported:

```bash
npm run lint:fix
```

### Prettier

Format the codebase:

```bash
npm run format
```

Check formatting without changing files:

```bash
npm run format:check
```

### Tests

Run the full test suite:

```bash
npm run test
```

Run tests while developing:

```bash
npm run test:watch
```

The current test suite validates core experience behavior including:

- initial state;
- intro progression;
- stage transitions;
- sequential memory unlocking;
- ship navigation;
- visited memory tracking;
- photo progress;
- gift unlocking;
- final reveal state;
- free exploration;
- sound and bonus state;
- image source resolution.

---

## Full validation

Before committing important changes or deploying the project, run:

```bash
npm run check
```

This command runs:

```text
TypeScript validation
        ↓
Automated tests
        ↓
ESLint
        ↓
Prettier check
        ↓
Production build
```

A successful `npm run check` is the recommended baseline before merging or deploying changes.

```

---

## Contributing

Contributions are welcome.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow, code-quality requirements, and pull request guidelines.

## Security

Please review [SECURITY.md](SECURITY.md) for instructions on reporting security vulnerabilities responsibly.

---

## License

This project is licensed under the [MIT License](LICENSE).
```
