# Photos

Place your memory photos in this directory.

The default configuration expects names such as:

```text
memory1-1.jpg
memory1-2.jpg
memory2-1.webp
memory3-1.png
```

You do not need to include the extension in `src/data/memories.ts`.

The photo loader automatically checks common image formats.

Supported formats include:

- JPG / JPEG
- PNG
- WebP
- AVIF

If a configured photo is missing, the application automatically generates a placeholder so the experience remains usable.

See `src/data/memories.ts` to customize your memory collections.
