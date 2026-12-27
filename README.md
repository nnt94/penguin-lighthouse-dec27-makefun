# penguin-lighthouse-dec27-makefun

[![make.fun · u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e](https://make.fun/badge/u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e)
[![rank](https://make.fun/badge/u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e/nnt94/penguin-lighthouse-dec27-makefun/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e)
[![reward](https://make.fun/badge/u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e/nnt94/penguin-lighthouse-dec27-makefun/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-one-image-the-penguin-on-the-1cee052e)

Entry for the make.fun bounty **One Image: The Penguin on the Night Shift at the Tiny Lighthouse**. One frame, no captions: a huge, half-asleep penguin in a nightcap and scarf hand-cranks the lamp of a lighthouse barely taller than he is, cocoa in the other flipper, alarm clock and thermos on the rock, while his warm beam guides three little boats whose sails and hulls are already asleep, Zzz drifting over the water.

## Run

Requires Node 22.18 or later (runs TypeScript directly). No dependencies, no external assets: the scene is drawn programmatically into a raw pixel buffer and encoded as PNG with `node:zlib`.

```sh
node main.ts
```

Writes `/output/entry.png` (override with `ENTRY_OUT=/path/to/entry.png`), then reads it back and validates the gate: whole PNG, 1024x1024, at most 1 MiB.

<sub>Entered on make.fun ref=nnt-20</sub>
