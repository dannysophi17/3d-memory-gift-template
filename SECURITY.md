# Security Policy

## Reporting a vulnerability

If you discover a security vulnerability in 3D Memory Gift Template, please avoid publishing sensitive details in a public GitHub issue.

Instead, use GitHub's private vulnerability reporting feature when it is available for this repository.

When reporting a vulnerability, include:

- a clear description of the issue;
- steps to reproduce it;
- the affected part of the project;
- the potential impact;
- any relevant screenshots or console output that do not contain private information.

Please do not include credentials, personal photos, private media, tokens, secrets, or other sensitive data in reports.

## Supported version

Security fixes are maintained for the latest version of the template available on the default branch.

## Scope

Security reports are especially useful for issues involving application code, dependency usage, unsafe asset handling, unintended data exposure, or deployment configuration.

Problems related only to a user's own hosting provider, private infrastructure, credentials, or third-party assets may need to be handled directly with the corresponding provider.

## Dependencies

The project uses npm dependencies and a committed `package-lock.json`.

Contributors should avoid introducing dependencies that are unnecessary, abandoned, or from untrusted sources.

Dependency updates should be validated with:

```bash
npm run check
```

## Public repositories and personal assets

Projects created from this template may contain personal photos, videos, audio, or custom 3D models.

Before making a customized repository public, review all files carefully and confirm that no private or sensitive assets are included.

The original template is designed to work without personal assets.

## Disclosure

Please allow reasonable time for a reported vulnerability to be investigated and addressed before publishing technical details publicly.
