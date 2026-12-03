# Historical visual verification

These measurements describe an earlier build with sample content. They do not establish pixel parity for the current blank-content build.

Current project-library, theme customizer, General settings, and narrow settings navigation were captured against the unmodified desktop reference renderer in the same isolated Chromium session. Both used `zh-CN`, DPR 1, the bundled Public Sans font, reduced motion, and the same viewport (1280×800 or 390×844). The light and dark states used the default preset. No reference screenshots are stored in the workspace.

Counts are exact RGB mismatches after masking only the brand marks, the workspace-name glyph area, and the titlebar items translated horizontally by the longer replacement brand. `>8` counts pixels whose largest absolute RGB-channel delta exceeded 8. This compares the renderer, not OS-composited window controls.

| State | Light exact / >8 | Dark exact / >8 | Unmasked pixels |
| --- | ---: | ---: | ---: |
| Project library, 1280×800 | 35 / 0 | 0 / 0 | 1,015,793 |
| Theme open, 1280×800 | 35 / 0 | 0 / 0 | 1,015,793 |
| General settings, 1280×800 | 4 / 0 | 2 / 0 | 1,013,196 |
| Project library, 390×844 | 0 / 0 | 0 / 0 | 327,791 |
| Theme open, 390×844 | 0 / 0 | 0 / 0 | 327,791 |
| General settings, 390×844 | 0 / 0 | 0 / 0 | 325,716 |
| Settings drawer, 390×844 | 0 / 0 | 0 / 0 | 325,716 |

## macOS Electron window

The existing reference Electron executable loaded its current loopback renderer; the target loaded its production renderer from disk. Both used the same Electron 45 binary, a 1280×800 content viewport, a 760×600 native minimum, and the same loopback service fixture. Retina screenshots were 2560×1600; branding masks were scaled to device pixels. Captures contain the native application's renderer but not macOS-composited traffic-light pixels.

| State | Light exact / >8 | Dark exact / >8 | Unmasked pixels |
| --- | ---: | ---: | ---: |
| Project library, 1280×800 | 6,042 / 6,012 | 1,859 / 0 | 4,069,632 |
| Theme open, 1280×800 | 3,628 / 0 | 2,052 / 0 | 4,069,632 |
| General settings, 1280×800 | 0 / 0 | 0 / 0 | 4,052,928 |
| Project library, 760×600 | 0 / 0 | 484 / 0 | 1,797,632 |
| Theme open, 760×600 | 3,697 / 0 | 770 / 0 | 1,797,632 |
| General settings, 760×600 | 0 / 0 | 0 / 0 | 1,780,928 |
| Settings drawer, 760×600 | 693 / 0 | 4 / 0 | 1,780,928 |

The native table uses captures taken after a 500 ms settle. In an independent 100 ms run, the light desktop homepage had 0 mismatches and the open light theme panel had 8,510 (4,860 above delta 8). Both General settings shots were again exact after masking. The light captures are not reproducibly pixel-identical; the cause of the run-to-run variation was not established.

The native interaction run exercised preset, font, mode, radius, scale, reset, persistence, favicon changes, all 11 settings routes, and a native health probe using an address changed in Settings. It did not pixel-verify each settings subpage, non-default presets, OS-composited controls, other operating systems, or the native Dock icon pixels. The 390 px captures exercise responsive CSS below the native window minimum. Removed business routes were intentionally not compared.
