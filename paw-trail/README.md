# Paw Trail

My cat hops across the Pearl River in Guangzhou, visiting my nine most recent active days on GitHub. Each landing adds that day's contributions. The golden island marks the busiest day, with ties going to the most recent date.

[See the animation](https://raw.githubusercontent.com/yuxinww/yuxinww/paw-trail/paw-trail.gif) · [Read the nine dates](https://github.com/yuxinww/yuxinww/blob/paw-trail/days.json) · [Check the workflow](https://github.com/yuxinww/yuxinww/actions/workflows/paw-trail.yml)

## How it works

- The [workflow](../.github/workflows/paw-trail.yml) checks my [public GitHub calendar](https://github.com/users/yuxinww/contributions) daily at 00:23 UTC, on relevant pushes to main, and on manual runs. It uses the dates shown by GitHub.
- [calendar.js](calendar.js) checks the dates and total before selecting the last nine active days. The counter covers those nine days only. The scheduled run skips rendering when the data is unchanged.
- [kitten.js](kitten.js) draws my mascot, [scene.js](scene.js) animates the journey, and FFmpeg encodes a 16-second looping GIF.
- The generated branch `paw-trail` holds only the latest GIF and dates. Its snapshot is replaced only after validation. A failed update leaves the previous animation in place. Source history lives on `main`.

## Render locally

Use Node.js 22 or later, npm, curl, FFmpeg and ffprobe. From this directory run

```sh
npm ci --ignore-scripts
npm test
node calendar.js
npm run render
```

The animation and dates land in `output/`. Local rendering needs no credentials.
