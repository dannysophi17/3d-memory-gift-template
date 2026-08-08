# Deployment

This guide covers the recommended deployment workflow for projects created with the 3D Memory Gift Template.

The application does not require a database or backend service. The interactive experience, state management, assets, and 3D rendering run in the browser.

## Before deploying

Run the complete validation suite:

```bash
npm run check
```

This verifies:

```text
TypeScript
    ↓
Tests
    ↓
ESLint
    ↓
Prettier
    ↓
Production build
```

Do not deploy until this command completes successfully.

Also verify that the project does not contain private or unlicensed assets that should not be published.

---

## Deploy with Vercel

Vercel is the simplest deployment option for a Next.js project.

### 1. Push the project to GitHub

Make sure the repository containing your customized version is available on GitHub.

### 2. Import the repository

Create a new Vercel project and import the GitHub repository.

Vercel should detect Next.js automatically.

The standard project settings are:

```text
Framework: Next.js
Install command: npm install
Build command: npm run build
Output: managed automatically by Next.js/Vercel
```

No environment variables are required by the default template.

### 3. Deploy

Start the deployment from the Vercel dashboard.

After the production build succeeds, Vercel provides a public URL for the experience.

### 4. Test the production version

Open the deployed site and verify the complete experience:

```text
Intro
  ↓
Launch
  ↓
Memory stars
  ↓
Photo interactions
  ↓
Final gift
  ↓
Free exploration
```

If optional functionality is enabled, test that as well.

---

## Deploy from a GitHub Template

If you created your project using GitHub's **Use this template** feature, deploy the new repository rather than the original template repository.

Your personal assets and configuration should live only in your generated project.

This is especially important when the original template is public.

---

## Deploy on another Node.js platform

The template can also be hosted on platforms capable of running a standard Next.js production application.

The typical build workflow is:

```bash
npm install
npm run build
npm run start
```

The host should use a supported Node.js version matching the requirements declared in `package.json`.

Node.js 24 is the recommended development version for this repository.

---

## Public assets

Files stored inside `public/` are included as publicly accessible static assets.

For example:

```text
public/photos/memory1-1.webp
```

is served from:

```text
/photos/memory1-1.webp
```

The same applies to assets inside:

```text
public/models/
public/video/
public/audio/
```

Do not place secrets, private documents, credentials, or assets that should remain confidential inside `public/`.

---

## Photo optimization

The application downsizes large memory images before converting them into GPU textures, but optimized source assets are still recommended.

For production deployments, prefer compressed formats such as WebP when possible.

Reducing source file sizes improves:

```text
Repository size
Network transfer
Initial loading time
Mobile performance
```

---

## 3D model optimization

Custom GLB or GLTF models can have a significant impact on loading performance.

Before deploying a custom gift model:

1. Remove unused objects and materials.
2. Reduce excessive polygon counts when possible.
3. Compress large textures.
4. Prefer GLB for a convenient single-file asset when appropriate.
5. Test the experience on both desktop and mobile devices.

The template automatically normalizes and centers the gift model, but it does not automatically optimize the model's geometry or embedded textures.

---

## Video and audio assets

Large videos and audio files can substantially increase repository and deployment size.

For public projects:

```text
Use optimized media files
Use only assets you are allowed to redistribute
Avoid unnecessarily high bitrates
Test loading on slower connections
```

For especially large media collections, consider hosting the files outside the application instead of committing them directly to the repository.

---

## Production verification

After deployment, verify more than just the home screen.

Test the full flow on the production URL and confirm that:

- the intro loads correctly;
- the WebGL scene renders;
- navigation between memory stars works;
- photos load or fall back to placeholders;
- the final gift unlocks correctly;
- custom models load if configured;
- sound controls behave correctly;
- optional bonus content works if enabled;
- the layout remains usable on smaller screens;
- no private development assets were accidentally published.

Browser developer tools can also help identify missing files, console errors, and unexpectedly large network requests.

---

## Updating a deployment

After making changes:

```bash
npm run check
```

Commit and push the validated changes to the repository connected to your hosting provider.

Platforms with Git-based deployments can then rebuild the project automatically from the new commit.

---

## Deployment checklist

Before sharing the final URL:

```text
[ ] npm run check passes
[ ] Personal text has been reviewed
[ ] Photos are the intended production versions
[ ] Models load correctly
[ ] Optional video/audio assets are licensed for use
[ ] No secrets or private files are inside public/
[ ] Desktop experience tested
[ ] Mobile experience tested
[ ] Full memory progression tested
[ ] Final gift tested
[ ] Production URL tested after deployment
```

For common runtime and asset-loading problems, see [Troubleshooting](troubleshooting.md).
