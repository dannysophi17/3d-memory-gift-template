# Troubleshooting

This guide covers common problems you may encounter while developing or customizing the 3D Memory Gift Template.

Before debugging individual issues, make sure the project passes the standard validation commands.

```bash
npm run typecheck
npm run test
npm run lint
```

For the complete validation pipeline:

```bash
npm run check
```

---

## Development server does not start

Start the project with:

```bash
npm run dev
```

If the command fails, first verify your Node.js and npm versions:

```bash
node --version
npm --version
```

The project requires Node.js 20.9 or newer.

Node.js 24 is the recommended development version.

If you use `nvm`:

```bash
nvm use
```

If dependencies appear to be incomplete or corrupted, reinstall them:

```bash
rm -rf node_modules
npm install
```

Avoid deleting `package-lock.json` unless you intentionally want to regenerate the dependency lockfile.

---

## Next.js route types are missing

The project uses generated Next.js route types.

If TypeScript reports missing generated route types, run:

```bash
npm run typecheck
```

The project's typecheck command runs:

```text
next typegen
    ↓
tsc --noEmit
```

This generates the required route definitions before TypeScript validation.

---

## A memory photo is not loading

Memory photos belong inside:

```text
public/photos/
```

If `memories.ts` contains:

```ts
src: '/photos/memory1-1',
```

the loader checks supported image extensions automatically.

For example:

```text
memory1-1.jpg
memory1-1.jpeg
memory1-1.png
memory1-1.webp
memory1-1.avif
```

Verify that:

- the file is inside `public/photos/`;
- the base file name matches the configured source;
- capitalization is correct;
- the image format is supported;
- the image file itself is valid.

---

## I see `ADD YOUR PHOTO` instead of my image

This is expected fallback behavior.

When the application cannot find a configured photo, it generates a placeholder texture automatically.

For example, if the application expects:

```text
/photos/memory2-3
```

but no matching file exists inside:

```text
public/photos/
```

the generated placeholder is shown instead.

Add a matching image file and reload the page.

---

## I replaced a photo but still see the old one

Photo textures are cached during the browser session.

After replacing an asset during development, refresh the page.

If the browser still shows an older version:

1. perform a hard refresh;
2. reopen the development page;
3. restart `npm run dev` if necessary.

Also verify that you replaced the exact file expected by `src/data/memories.ts`.

---

## My photo looks stretched

The photo system stores the original image dimensions and uses them to preserve aspect ratio.

If a photo still appears visually unsuitable, check the source image itself.

Very unusual panoramas, extremely tall images, or incorrectly exported files may not fit naturally into the memory presentation.

Using conventional landscape or portrait photographs generally produces the best results.

---

## Photos load slowly

Large source images can increase network and decoding time even though the application downsizes oversized images before they become GPU textures.

For better performance:

- optimize images before adding them;
- prefer WebP when appropriate;
- avoid unnecessarily large resolutions;
- reduce large file sizes;
- test on slower connections and mobile devices.

The application also preloads photos with limited concurrency to avoid loading every image simultaneously.

---

## My custom 3D model does not appear

Verify the model path in:

```text
src/config/gift.config.ts
```

For example:

```ts
modelUrl: '/models/special-gift.glb',
```

requires:

```text
public/models/special-gift.glb
```

Paths inside `public/` are referenced from the root URL, so do not include `public` in the configured URL.

Correct:

```text
/models/special-gift.glb
```

Incorrect:

```text
/public/models/special-gift.glb
```

---

## The custom gift falls back to the procedural model

This means the configured external model could not be used successfully.

Check:

- the model path;
- the file name and capitalization;
- whether the file exists;
- whether the GLB/GLTF file is valid;
- browser console errors;
- failed network requests in developer tools.

The fallback is intentional so a broken optional model does not prevent the experience from continuing.

---

## My 3D model is too large or too small

The gift loader calculates the model bounds and normalizes its size automatically.

The target display size is controlled by:

```text
src/config/gift.config.ts
```

Adjust:

```ts
modelSize: 3,
```

For example:

```ts
modelSize: 2.5,
```

makes the normalized model smaller.

A larger value increases its final display size.

Avoid modifying the original model scale inside `GiftModel.tsx` unless you are changing the template's rendering behavior itself.

---

## My custom model is off-center

The gift loader automatically calculates the model bounding box and centers the cloned scene.

If a model still appears visually off-center, the model itself may contain:

- invisible geometry;
- unexpected helper objects;
- objects located far from the visible mesh;
- unusual transforms.

Inspect the asset in a 3D editor such as Blender and remove unnecessary objects or apply transforms before exporting again.

---

## Model materials look different before reveal

This is expected.

Before the final gift is revealed, custom models use a temporary mystery appearance.

When the reveal occurs, the original model materials are restored.

This keeps the identity of the final gift hidden during the guessing stage.

---

## Bonus content does not appear

Bonus content is disabled by default.

Open:

```text
src/config/bonus.config.ts
```

and verify:

```ts
enabled: true,
```

Also make sure at least one valid clip is configured.

Example:

```ts
clips: [
  {
    id: 'bonus-1',
    label: 'CLIP 01',
    src: '/video/bonus-1.mp4',
  },
],
```

The corresponding file should exist at:

```text
public/video/bonus-1.mp4
```

When:

```ts
enabled: false,
```

bonus-related navigation and interactions remain hidden intentionally.

---

## Video does not play

Check that:

- the file exists inside `public/video/`;
- the configured path is correct;
- the browser supports the video's encoding;
- the file is not corrupted;
- the network request succeeds.

A `.mp4` extension alone does not guarantee that every browser supports the codec used inside the file.

Browser autoplay restrictions may also affect media depending on how audio playback is initiated.

---

## Audio does not play automatically

Modern browsers restrict autoplaying audio until the user interacts with the page.

If audio does not start immediately when the site loads, interact with the experience first.

Also verify that the configured or expected audio file exists inside:

```text
public/audio/
```

Use browser developer tools to check for missing files or playback-related errors.

---

## Sound controls do not seem to work

The experience stores sound state in the Zustand store.

If the interface responds but no audio is heard, check:

- browser tab mute settings;
- system volume;
- audio file availability;
- browser autoplay restrictions;
- console errors.

---

## A star is locked

Memory progression is sequential by default.

The first regular memory star is available at the beginning.

Later stars unlock as previous memory stars are completed.

The final gift remains locked until all required regular memory stars have been visited.

This is expected application behavior rather than a rendering problem.

---

## The final gift does not unlock

Verify that all regular memory stars have been completed.

The experience store derives gift availability from the configured regular stars.

If you changed the memory or stage configuration, run:

```bash
npm run test
```

The test suite includes progression and unlocking behavior.

---

## A newly added memory does not appear

Memory content is defined in:

```text
src/data/memories.ts
```

but the 3D scene positions are configured separately in:

```text
src/config/stages.config.ts
```

If you add or remove memory collections, make sure the stage configuration also provides the corresponding scene structure.

The default template is configured for three regular memory stars plus the final gift star.

---

## The app looks broken on mobile

3D experiences can behave differently across screen sizes and devices.

Check:

- viewport scaling;
- browser orientation;
- available screen space;
- device GPU capabilities;
- oversized custom models;
- large textures or media files.

Test both portrait and landscape orientations when relevant.

Also test the deployed production build, not only the local development server.

---

## The 3D scene is blank

Open browser developer tools and check the console.

Possible causes include:

- WebGL not being available;
- GPU acceleration being disabled;
- browser rendering issues;
- JavaScript runtime errors;
- unsupported device or browser environments;
- failed scene asset loading.

Try another modern browser before changing the application code.

---

## Performance is poor

WebGL performance depends heavily on the user's device and the assets added to the template.

Common causes include:

```text
Large image files
High-polygon custom models
Large model textures
Large video files
Too many browser tabs
Low-power mobile GPUs
```

Start by testing the default procedural version of the template.

If the default version performs well but the customized version does not, inspect the assets you added.

---

## `npm run test` fails

Run:

```bash
npm run test
```

and read the first failing test rather than only the final summary.

The main test suite validates the experience store and progression behavior.

If you intentionally changed progression rules, update the implementation and tests together.

Do not modify tests only to make a failing implementation appear correct.

---

## `npm run lint` fails

Run:

```bash
npm run lint
```

For automatically fixable problems:

```bash
npm run lint:fix
```

Then run lint again:

```bash
npm run lint
```

Review automatic changes before committing them.

---

## Prettier reports formatting differences

Check formatting with:

```bash
npm run format:check
```

Apply formatting with:

```bash
npm run format
```

Then verify again:

```bash
npm run format:check
```

---

## Production build fails

Run the production build locally:

```bash
npm run build
```

If it fails, also run the individual checks:

```bash
npm run typecheck
npm run test
npm run lint
npm run format:check
```

Fix the earliest meaningful error before debugging errors that may only be consequences of it.

---

## `npm run check` fails

The `check` command runs several validation stages in sequence.

If it stops, identify which command failed:

```text
typecheck
test
lint
format:check
build
```

Run that command separately for clearer output.

For example:

```bash
npm run typecheck
```

or:

```bash
npm run build
```

Once fixed, run the complete pipeline again:

```bash
npm run check
```

---

## Browser console shows missing asset requests

Check the requested URL.

Assets inside:

```text
public/
```

are served without the `public` prefix.

For example:

```text
public/photos/example.webp
```

becomes:

```text
/photos/example.webp
```

The same rule applies to:

```text
/models/
/video/
/audio/
```

---

## Development works but production does not

Run:

```bash
npm run build
npm run start
```

and test the production version locally.

Production builds can reveal issues that are less visible during `next dev`.

Also check:

- exact file-name capitalization;
- missing public assets;
- invalid model or media paths;
- browser console errors.

Case-sensitivity problems are especially important when deploying from systems that treat file names differently from macOS.

---

## Still stuck?

Try reducing the project temporarily to its default configuration:

```text
No custom gift model
No bonus content
No personal audio/video
Default memory configuration
```

If the default experience works, reintroduce custom assets one at a time.

This helps determine whether the issue comes from the application itself or from a specific customized asset.

When reporting a reproducible bug, include:

- Node.js version;
- browser and version;
- operating system;
- steps to reproduce;
- expected behavior;
- actual behavior;
- relevant console output.

Do not include private photos, credentials, or other sensitive files in public bug reports.
