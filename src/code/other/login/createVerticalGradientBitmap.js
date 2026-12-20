function createVerticalGradientBitmap(width, height, topColor, bottomColor) {
  let bitmapData = new BitmapData(width, height, false, 4278190080);
  let topRed = (topColor >>> 16) & 255;
  let topGreen = (topColor >>> 8) & 255;
  let topBlue = topColor & 255;
  let bottomRed = (bottomColor >>> 16) & 255;
  let bottomGreen = (bottomColor >>> 8) & 255;
  let bottomBlue = bottomColor & 255;
  for (let row = 0; row < height; row++) {
    let ratio = height <= 1 ? 0 : row / (height - 1);
    let red = Math.round(topRed + (bottomRed - topRed) * ratio);
    let green = Math.round(topGreen + (bottomGreen - topGreen) * ratio);
    let blue = Math.round(topBlue + (bottomBlue - topBlue) * ratio);
    let color = ((255 << 24) | (red << 16) | (green << 8) | blue) >>> 0;
    for (let j = 0; j < width; j++) bitmapData.setPixel32(j, row, color);
  }
  return bitmapData;
}
__name(createVerticalGradientBitmap, "createVerticalGradientBitmap");
