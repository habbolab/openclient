var Rasterizer = class {
  static {
    __name(this, "Rasterizer");
  }
  static line(bitmapData, start, end, color) {
    let deltaX = end.x - start.x;
    let deltaY = end.y - start.y;
    let stepX = deltaX > 0 ? 1 : -1;
    let stepY = deltaY > 0 ? 1 : -1;
    let error = 0;
    let x = start.x;
    let y = start.y;
    deltaX = Math.abs(deltaX);
    deltaY = Math.abs(deltaY);
    bitmapData.lock();
    bitmapData.setPixel32(x, y, color);
    if (!(deltaX === 0 && deltaY === 0)) {
      if (deltaX > deltaY)
        for (let i = deltaX - 1; i >= 0; i--) {
          error += deltaY;
          x += stepX;
          if (error >= deltaX / 2) {
            error -= deltaX;
            y += stepY;
          }
          bitmapData.setPixel32(x, y, color);
        }
      else
        for (let i = deltaY - 1; i >= 0; i--) {
          error += deltaX;
          y += stepY;
          if (error >= deltaY / 2) {
            error -= deltaY;
            x += stepX;
          }
          bitmapData.setPixel32(x, y, color);
        }
      bitmapData.setPixel32(end.x, end.y, color);
      bitmapData.unlock();
    }
  }
  static getFlipHBitmapData(sourceBitmapData) {
    if (sourceBitmapData == null) return null;
    let bitmapData = new BitmapData(sourceBitmapData.width, sourceBitmapData.height, true, 16777215);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(-1, 1);
    flashMatrix.translate(sourceBitmapData.width, 0);
    bitmapData.draw(sourceBitmapData, flashMatrix);
    return bitmapData;
  }
  static getFlipVBitmapData(sourceBitmapData) {
    if (sourceBitmapData == null) return null;
    let bitmapData = new BitmapData(sourceBitmapData.width, sourceBitmapData.height, true, 16777215);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(1, -1);
    flashMatrix.translate(0, sourceBitmapData.height);
    bitmapData.draw(sourceBitmapData, flashMatrix);
    return bitmapData;
  }
  static getFlipHVBitmapData(sourceBitmapData) {
    if (sourceBitmapData == null) return null;
    let bitmapData = new BitmapData(sourceBitmapData.width, sourceBitmapData.height, true, 16777215);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(-1, -1);
    flashMatrix.translate(sourceBitmapData.width, sourceBitmapData.height);
    bitmapData.draw(sourceBitmapData, flashMatrix);
    return bitmapData;
  }
};
