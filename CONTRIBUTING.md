# Contributing

Thanks for your interest in contributing to 3D Memory Gift Template.

Contributions that improve the template, documentation, developer experience, accessibility, performance, testing, or customization options are welcome.

## Development setup

Fork or clone the repository, then install the dependencies:

```bash
npm install
```

Start the development server:

```
npm run dev
```

The default template should run without requiring personal photos, custom models, videos, or other external assets.

## Branches

Create a dedicated branch for each change.

Examples:

```
feat/custom-memory-layout
fix/photo-loader-fallback
docs/improve-deployment-guide
test/gift-progression
```

Avoid making unrelated changes in the same branch.

## Commit messages

Use clear Conventional Commit-style messages when possible.

Examples:

```
feat: add configurable memory layout
fix: handle invalid gift model dimensions
docs: clarify photo customization
test: cover memory unlock progression
refactor: simplify scene configuration
chore: update development tooling
```

Common prefixes include:

```
feat
fix
docs
test
refactor
chore
style
```

## Before submitting changes

Run the complete validation pipeline:

```
npm run check
```

This runs:

```
typecheck
    ↓
tests
    ↓
lint
    ↓
format check
    ↓
production build
```

Please fix any failures before opening a pull request.

## Code style

The project uses:

```
TypeScript
ESLint
Prettier
EditorConfig
```

To format the project:

```
npm run format
```

To check formatting without changing files:

```
npm run format:check
```

Avoid introducing formatting conventions that conflict with the existing project configuration.

## Tests

Changes to experience logic should include or update tests when appropriate.

Run tests with:

```
npm run test
```

For watch mode:

```
npm run test:watch
```

Do not change tests only to hide incorrect application behavior.

## Pull requests

Keep pull requests focused on one clear purpose.

A useful pull request should explain:

1. What changed
2. Why the change is useful
3. How it was tested
4. Whether it affects customization or existing behavior

Screenshots or short recordings are helpful for visible UI or 3D changes.

## Public assets and privacy

Do not include personal, private, copyrighted, or unlicensed assets in contributions.

This includes:

```
Personal photos
Private videos
Commercial music
Credentials
Secrets
Private documents
Unlicensed 3D models
```

Use generic or properly licensed assets when a contribution requires media.

Never commit secrets or environment credentials.

## Documentation

If a change affects how users configure or use the template, update the relevant documentation.

Documentation is organized across:

```
README.md
docs/customization.md
docs/architecture.md
docs/deployment.md
docs/troubleshooting.md
```

## Reporting bugs

When reporting a reproducible issue, include enough information to investigate it safely:

```
Node.js version
Browser and version
Operating system
Steps to reproduce
Expected behavior
Actual behavior
Relevant console output
```

Do not include private photos, credentials, or sensitive files in public issues.

## License

By contributing to this repository, you agree that your contributions will be licensed under the same [MIT License](LICENSE) as the project.
