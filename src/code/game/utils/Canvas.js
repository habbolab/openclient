var Canvas = class Canvas extends BitmapData {
  static {
    __name(this, "Canvas");
  }
  constructor(width, height, transparent = true, fillColor = 0) {
    super(width, height, transparent, fillColor);
  }
  drawQuad(points, bitmapData, r = 4294967295) {
    if (points.length !== 4) return;
    let origin;
    let sampler;
    if (points[1]?.x === points[3]?.x) {
      origin = points[3] ?? new FlashPoint();
      sampler =
        (points[0]?.y ?? 0) < (points[1]?.y ?? 0) ? Canvas.sampleLeftWallTexture : Canvas.sampleRightWallTexture;
    } else {
      origin = points[3] ?? new FlashPoint();
      sampler = Canvas.sampleFloorTexture;
    }
    this.fillTriangle(points.slice(0, 3), bitmapData, origin, sampler, r);
    this.fillTriangle(points.slice(1, 4), bitmapData, origin, sampler, r);
  }
  fillTriangle(points, bitmapData, origin, callback, color) {
    if (points.length !== 3) return;
    let sorted = points.map((point) => point.clone());
    sorted.sort(Canvas.sortByVerticalPosition);
    let flashPoint = new FlashPoint(
      (sorted[1]?.x ?? 0) - (sorted[0]?.x ?? 0),
      (sorted[1]?.y ?? 0) - (sorted[0]?.y ?? 0),
    );
    let flashPoint2 = new FlashPoint(
      (sorted[2]?.x ?? 0) - (sorted[0]?.x ?? 0),
      (sorted[2]?.y ?? 0) - (sorted[0]?.y ?? 0),
    );
    let flashPoint3 = new FlashPoint(
      (sorted[2]?.x ?? 0) - (sorted[1]?.x ?? 0),
      (sorted[2]?.y ?? 0) - (sorted[1]?.y ?? 0),
    );
    if (flashPoint.y !== 0 && flashPoint2.y !== 0)
      for (let i = 0; i < flashPoint.y; i++) {
        let b = (sorted[0]?.x ?? 0) + (flashPoint.x / flashPoint.y) * i;
        let _ = (sorted[0]?.x ?? 0) + (flashPoint2.x / flashPoint2.y) * i;
        this.drawHorizontalLine(b, _, (sorted[0]?.y ?? 0) + i, bitmapData, origin, callback, color);
      }
    if (flashPoint2.y !== 0 && flashPoint3.y !== 0)
      for (let i = 0; i < flashPoint3.y; i++) {
        let b = (sorted[1]?.x ?? 0) + (flashPoint3.x / flashPoint3.y) * i;
        let _ = (sorted[0]?.x ?? 0) + (flashPoint2.x / flashPoint2.y) * ((flashPoint.y ?? 0) + i);
        this.drawHorizontalLine(b, _, (sorted[1]?.y ?? 0) + i, bitmapData, origin, callback, color);
      }
  }
  static colorize(color, tint) {
    if (tint === 4294967295) return color;
    let red = (tint >> 16) & 255;
    let green = (tint >> 8) & 255;
    let blue = tint & 255;
    red = (((color >> 16) & 255) * red) / 255;
    green = (((color >> 8) & 255) * green) / 255;
    blue = ((color & 255) * blue) / 255;
    return (color && 4278190080) | (red << 16) | (green << 8) | blue;
  }
  static averageColor(bitmapData) {
    if (bitmapData == null) return 16777215;
    let redSum = 0;
    let greenSum = 0;
    let blueSum = 0;
    let count = 0;
    for (let i = 0; i < bitmapData.width; i++)
      for (let j = 0; j < bitmapData.height; j++) {
        let pixel32 = bitmapData.getPixel32(i, j);
        if (((pixel32 >> 24) & 255) > 0) {
          redSum += (pixel32 >> 16) & 255;
          greenSum += (pixel32 >> 8) & 255;
          blueSum += pixel32 & 255;
          count++;
        }
      }
    return count === 0
      ? 16777215
      : ((redSum /= count), (greenSum /= count), (blueSum /= count), (redSum << 16) | (greenSum << 8) | blueSum);
  }
  static sortByVerticalPosition(first, second) {
    return first.y > second.y ? 1 : first.y < second.y ? -1 : 0;
  }
  drawHorizontalLine(startX, endX, y, bitmapData, origin, callback, color) {
    if (startX < endX)
      for (let i = startX; i < endX; i++) this.setPixel32(i, y, callback(bitmapData, origin, i, y, color));
    else for (let i = endX; i < startX; i++) this.setPixel32(i, y, callback(bitmapData, origin, i, y, color));
  }
  static sampleLeftWallTexture(bitmapData, origin, x, y, color) {
    if (bitmapData == null) return color;
    let offsetX = x - origin.x;
    let offsetY = y - origin.y;
    let textureX = offsetX % bitmapData.width;
    let textureY = (offsetY + offsetX / 2) % bitmapData.height;
    let pixel32 = bitmapData.getPixel32(textureX, textureY);
    return Canvas.colorize(pixel32, color);
  }
  static sampleRightWallTexture(bitmapData, origin, x, y, color) {
    if (bitmapData == null) return color;
    let offsetX = x - origin.x;
    let offsetY = y - origin.y;
    let textureX = offsetX % bitmapData.width;
    let textureY = (offsetY - offsetX / 2) % bitmapData.height;
    let pixel32 = bitmapData.getPixel32(textureX, textureY);
    return Canvas.colorize(pixel32, color);
  }
  static sampleFloorTexture(bitmapData, origin, x, y, color) {
    if (bitmapData == null) return color;
    let offsetX = x - origin.x;
    let offsetY = y - origin.y;
    let textureX = (offsetY + offsetX / 2) % bitmapData.width;
    let textureY = (offsetY - offsetX / 2) % bitmapData.height;
    let pixel32 = bitmapData.getPixel32(textureX, textureY);
    return Canvas.colorize(pixel32, color);
  }
};
