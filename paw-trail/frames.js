const { createCanvas, loadImage, Path2D } = require("@napi-rs/canvas");
const { once } = require("node:events");
const days = require("./output/days.json");
const pawTrail = require("./scene");
globalThis.Path2D = Path2D;

async function render() {
  const art = await loadImage("pearl.png");
  const stage = createCanvas(2002, 786);
  const scene = pawTrail(stage, art, days, createCanvas);
  const gif = createCanvas(1001, 393);
  const ctx = gif.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  const fps = 20;
  for (let i = 0; i < scene.lengthSec * fps; i++) {
    scene.render(i / fps);
    ctx.drawImage(stage, 0, 0, gif.width, gif.height);
    if (!process.stdout.write(gif.data())) await once(process.stdout, "drain");
  }
}

render().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
