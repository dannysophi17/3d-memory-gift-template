# Customization

Most projects created from this template only need changes inside:

```text
src/config/
src/data/
public/
```

You normally do not need to edit the Three.js scene components, Zustand store, or rendering utilities.

## Customization map

| What you want to change              | File or directory                 |
| ------------------------------------ | --------------------------------- |
| Recipient and experience text        | `src/config/experience.config.ts` |
| Memory titles and photo collections  | `src/data/memories.ts`            |
| Final 3D gift                        | `src/config/gift.config.ts`       |
| Optional bonus content               | `src/config/bonus.config.ts`      |
| Star positions and scene progression | `src/config/stages.config.ts`     |
| Memory photos                        | `public/photos/`                  |
| Custom 3D models                     | `public/models/`                  |
| Bonus videos                         | `public/video/`                   |
| Audio files                          | `public/audio/`                   |

---

## 1. Customize the recipient and messages

Open:

```text
src/config/experience.config.ts
```

This file contains the main user-facing text of the experience.

Example:

```ts
export const experienceConfig = {
  recipient: {
    name: 'Alex',
    displayName: 'Alex',
  },

  intro: {
    missionLabel: 'SPECIAL MISSION',
    closedLetterPrompt: 'YOU HAVE A LETTER WAITING...',
    title: 'Happy Birthday!',
    message:
      'Explore each star, discover the memories hidden inside, and unlock the final surprise.',
    closingMessage: 'Good luck!',
    recipientLabel: 'For',
    launchButton: 'LAUNCH',
  },

  loading: {
    memoriesLabel: 'LOADING MEMORIES',
  },

  gift: {
    guessQuestion: 'WHAT DO YOU THINK IT IS?',
    guessPlaceholder: 'Write your guess',
    revealButton: 'REVEAL',
    revealedTitle: 'SURPRISE!',
    celebrationMessage: 'YOU MADE IT TO THE END!',
    answerLabel: 'YOU SAID',
    finalHint:
      'THE UNIVERSE IS NOW OPEN. YOU CAN RETURN TO ANY MEMORY WHENEVER YOU WANT.',
  },

  navigation: {
    backToSpace: 'BACK TO SPACE',
  },
};
```

You can change the text values without modifying the UI components that consume them.

---

## 2. Configure memory collections

Open:

```text
src/data/memories.ts
```

The default template contains three memory collections.

Example:

```ts
export const memories = [
  {
    id: 'memory-1',
    label: 'Star 1',
    title: 'Where it all began',
    photos: createPhotoSet('memory1', 7),
  },
  {
    id: 'memory-2',
    label: 'Star 2',
    title: 'Favorite adventures',
    photos: createPhotoSet('memory2', 8),
  },
  {
    id: 'memory-3',
    label: 'Star 3',
    title: 'Moments worth keeping',
    photos: createPhotoSet('memory3', 10),
  },
];
```

The second argument passed to `createPhotoSet()` is the number of photos expected for that memory.

For example:

```ts
photos: createPhotoSet('memory1', 4),
```

expects:

```text
memory1-1
memory1-2
memory1-3
memory1-4
```

inside `public/photos/`.

The file extension is resolved automatically.

---

## 3. Add your photos

Place your images inside:

```text
public/photos/
```

For example:

```text
public/photos/
├── memory1-1.jpg
├── memory1-2.webp
├── memory1-3.png
├── memory2-1.jpg
└── memory3-1.avif
```

Supported formats include:

- JPG / JPEG
- PNG
- WebP
- AVIF

You do not need to include the extension in `memories.ts`.

For example:

```ts
src: '/photos/memory1-1';
```

can resolve to:

```text
memory1-1.jpg
memory1-1.jpeg
memory1-1.png
memory1-1.webp
memory1-1.avif
```

### Missing photos

Missing files do not break the experience.

If a configured image cannot be found, the application generates a procedural placeholder automatically.

This makes a fresh clone of the template usable before any personal assets are added.

### Recommended photo preparation

For better loading performance:

- Prefer WebP or optimized JPEG files.
- Avoid uploading unnecessarily large source images.
- Keep images below a few megabytes whenever possible.
- Use descriptive and predictable file names.
- Do not commit private photos to a repository that will become public.

The application automatically downsizes oversized images before sending them to the GPU.

---

## 4. Customize the final gift

Open:

```text
src/config/gift.config.ts
```

By default, the template uses a procedural 3D gift, so no external model is required.

Example:

```ts
export const giftConfig = {
  modelUrl: null,

  modelSize: 3,

  fallback: {
    primaryColor: '#7b34bd',
    secondaryColor: '#9a4de0',
    accentColor: '#ffcf4d',
  },
};
```

With:

```ts
modelUrl: null,
```

the built-in 3D gift is used automatically.

You can customize its colors without editing the scene component.

---

## 5. Use your own 3D gift model

Custom GLB or GLTF models are optional.

Place the model inside:

```text
public/models/
```

For example:

```text
public/models/special-gift.glb
```

Then update:

```text
src/config/gift.config.ts
```

to:

```ts
export const giftConfig = {
  modelUrl: '/models/special-gift.glb',
  modelSize: 3,

  fallback: {
    primaryColor: '#7b34bd',
    secondaryColor: '#9a4de0',
    accentColor: '#ffcf4d',
  },
};
```

The template automatically:

- loads the model;
- clones the cached scene safely;
- calculates its bounds;
- centers it;
- normalizes its scale;
- displays a mystery silhouette before reveal;
- restores the original materials after reveal;
- falls back to the built-in procedural gift if the custom model cannot load.

This means custom models can usually be replaced without editing `GiftModel.tsx`.

---

## 6. Enable optional bonus content

Bonus video content is disabled by default.

Open:

```text
src/config/bonus.config.ts
```

Default configuration:

```ts
export const bonusConfig = {
  enabled: false,

  navLabel: 'Bonus',
  dialogLabel: 'Bonus content',
  title: 'BONUS AREA',
  closeLabel: 'CLOSE',

  clips: [],
};
```

To enable it:

```ts
export const bonusConfig = {
  enabled: true,

  navLabel: 'Bonus',
  dialogLabel: 'Bonus content',
  title: 'BONUS AREA',
  closeLabel: 'CLOSE',

  clips: [
    {
      id: 'bonus-1',
      label: 'CLIP 01',
      src: '/video/bonus-1.mp4',
    },
  ],
};
```

Then add the corresponding file:

```text
public/video/bonus-1.mp4
```

When `enabled` is `false`, bonus navigation and interactions are hidden automatically.

---

## 7. Add audio assets

Optional audio files belong inside:

```text
public/audio/
```

The project already contains an audio director and sound controls.

Only include audio that you created yourself, that is properly licensed, or that you have permission to redistribute.

Avoid committing copyrighted commercial music to a public repository.

---

## 8. Change star positions and scene progression

Advanced customization is available in:

```text
src/config/stages.config.ts
```

This file connects memory collections with positions in the Three.js world.

Example:

```ts
const memoryStars = [
  {
    ...memories[0],
    position: [-8, 2.5, -15],
  },
  {
    ...memories[1],
    position: [6, -1.5, -24],
  },
  {
    ...memories[2],
    position: [-3, 5, -33],
  },
];
```

Positions use Three.js coordinates:

```text
[x, y, z]
```

You can adjust these values to change where stars appear in the scene.

The same file also contains scene-level values such as:

```ts
shipStartPosition: [0, 0, 0],
flyDuration: 3.4,
```

Basic template usage does not require editing this file.

---

## What should I edit?

For most personalized versions of this project, the recommended workflow is:

```text
1. Edit src/config/experience.config.ts
2. Edit src/data/memories.ts
3. Add photos to public/photos/
4. Customize src/config/gift.config.ts
5. Optionally add a model, audio, or bonus video
6. Run npm run dev
7. Run npm run check before deploying
```

Everything else can usually stay unchanged.

---
