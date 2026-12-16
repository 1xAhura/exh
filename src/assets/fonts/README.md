# Fonts (Vazirmatn)

This application uses the **Vazirmatn** font. The font files are **not**
included in the source archive — copy your own Vazirmatn files into this
directory.

## Option 1 — Variable font (recommended)

Place one file here:

```
Vazirmatn[wght].woff2
```

The stylesheet `src/styles/fonts.css` already references this exact file name
and covers all weights (100–900).

## Option 2 — Static weights

Place these files here instead:

```
Vazirmatn-Regular.woff2
Vazirmatn-Medium.woff2
Vazirmatn-SemiBold.woff2
Vazirmatn-Bold.woff2
```

Then open `src/styles/fonts.css` and switch the two @font-face blocks:
comment out the variable-font block and uncomment the static-weights block
that is already prepared at the bottom of the file.

## Notes

- Do not rename the files unless you also update `src/styles/fonts.css`.
- Until a font file exists, the app renders with system fallback fonts
  (`Segoe UI` / `Tahoma`) and the dev console may show a 404 for the missing
  file — this is expected and harmless.
- `npm run build` fails if the referenced file does not exist yet (Vite
  verifies every asset it bundles). Add the font first, then build.
