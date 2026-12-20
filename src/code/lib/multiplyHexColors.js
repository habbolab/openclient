function multiplyHexColors(colorA, colorB) {
  if (colorA === 16777215 || !colorB) return colorB;
  if (colorB === 16777215 || !colorA) return colorA;
  let redA = (colorA >> 16) & 255;
  let greenA = (colorA >> 8) & 255;
  let blueA = colorA & 255;
  let redB = (colorB >> 16) & 255;
  let greenB = (colorB >> 8) & 255;
  let blueB = colorB & 255;
  let red = ((redA * redB) / 255) | 0;
  let green = ((greenA * greenB) / 255) | 0;
  let blue = ((blueA * blueB) / 255) | 0;
  return (red << 16) + (green << 8) + blue;
}
var initMultiplyHexColors = __esm(() => {
  "use strict";

  __name(multiplyHexColors, "multiplyHexColors");
});
