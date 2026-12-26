import sharp from "sharp";
for (const size of [192, 512, 180]) {
  await sharp("public/mark.svg")
    .resize(size, size)
    .png()
    .toFile(
      `public/${size === 180 ? "apple-touch-icon" : `icon-${size}`}.png`,
    );
}
const mark = await sharp("public/mark.svg").resize(340, 340).png().toBuffer();
await sharp({
  create: {
    width: 512,
    height: 512,
    channels: 4,
    background: "#0A0A0A",
  },
})
  .composite([{ input: mark, gravity: "centre" }])
  .png()
  .toFile("public/icon-maskable.png");
