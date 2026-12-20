var BitmapDataRenderer = class BitmapDataRenderer extends SkinRenderer {
  static {
    __name(this, "BitmapDataRenderer");
  }
  static MATRIX = new FlashMatrix();
  static COLOR_TRANSFORM = new ColorTransform();
  static ETCHING_COLOR_TRANSFORM = new ColorTransform(0, 0, 0, 1, 1, 1, 1, 0);
  static GREYSCALE_FILTER = new FlashColorMatrixFilter();
  static ZERO_POINT = new FlashPoint();
  static R = 0.212671;
  static G = 0.71516;
  static B = 0.072169;
  constructor(name) {
    super(name);
  }
  draw(windowModel, bitmapData, rectangle, state, unused) {
    let model = windowModel;
    let bitmapData2 = model.bitmapData;
    let sourceBitmap = bitmapData2;
    let rotatedBitmap = null;
    let filteredBitmap = null;
    if (sourceBitmap == null) return;
    let redFactor = ((windowModel.color & 16711680) >> 16) / 255;
    let greenFactor = ((windowModel.color & 65280) >> 8) / 255;
    let blueFactor = (windowModel.color & 255) / 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.alphaMultiplier = ((model.etchingColor >> 24) & 255) / 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.redOffset = (model.etchingColor >> 16) & 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.greenOffset = (model.etchingColor >> 8) & 255;
    BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.blueOffset = model.etchingColor & 255;
    if (model.greyscale) {
      BitmapDataRenderer.GREYSCALE_FILTER.matrix = [
        redFactor * BitmapDataRenderer.R,
        redFactor * BitmapDataRenderer.G,
        redFactor * BitmapDataRenderer.B,
        0,
        0,
        greenFactor * BitmapDataRenderer.R,
        greenFactor * BitmapDataRenderer.G,
        greenFactor * BitmapDataRenderer.B,
        0,
        0,
        blueFactor * BitmapDataRenderer.R,
        blueFactor * BitmapDataRenderer.G,
        blueFactor * BitmapDataRenderer.B,
        0,
        0,
        0,
        0,
        0,
        1,
        0,
      ];
      filteredBitmap = sourceBitmap.clone();
      filteredBitmap.applyFilter(
        filteredBitmap,
        filteredBitmap.rect,
        BitmapDataRenderer.ZERO_POINT,
        BitmapDataRenderer.GREYSCALE_FILTER,
      );
      sourceBitmap = filteredBitmap;
    } else {
      BitmapDataRenderer.COLOR_TRANSFORM.redMultiplier = redFactor;
      BitmapDataRenderer.COLOR_TRANSFORM.greenMultiplier = greenFactor;
      BitmapDataRenderer.COLOR_TRANSFORM.blueMultiplier = blueFactor;
      BitmapDataRenderer.COLOR_TRANSFORM.alphaMultiplier = 1;
      BitmapDataRenderer.COLOR_TRANSFORM.redOffset = 0;
      BitmapDataRenderer.COLOR_TRANSFORM.greenOffset = 0;
      BitmapDataRenderer.COLOR_TRANSFORM.blueOffset = 0;
      BitmapDataRenderer.COLOR_TRANSFORM.alphaOffset = 0;
      if (windowModel.dynamicStyleColor != null) {
        BitmapDataRenderer.COLOR_TRANSFORM.concat(windowModel.dynamicStyleColor);
      }
      if (
        BitmapDataRenderer.COLOR_TRANSFORM.redMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.greenMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.blueMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.alphaMultiplier !== 1 ||
        BitmapDataRenderer.COLOR_TRANSFORM.redOffset !== 0 ||
        BitmapDataRenderer.COLOR_TRANSFORM.greenOffset !== 0 ||
        BitmapDataRenderer.COLOR_TRANSFORM.blueOffset !== 0 ||
        BitmapDataRenderer.COLOR_TRANSFORM.alphaOffset !== 0
      ) {
        filteredBitmap = sourceBitmap.clone();
        filteredBitmap.colorTransform(filteredBitmap.rect, BitmapDataRenderer.COLOR_TRANSFORM);
        sourceBitmap = filteredBitmap;
      }
    }
    if (model.rotation !== 0) {
      let centerX = sourceBitmap.width / 2;
      let centerY = sourceBitmap.height / 2;
      rotatedBitmap = new BitmapData(sourceBitmap.width, sourceBitmap.height, true, 0);
      let flashMatrix = new FlashMatrix();
      flashMatrix.translate(-centerX, -centerY);
      flashMatrix.rotate((model.rotation / 180) * Math.PI);
      flashMatrix.translate(centerX, centerY);
      rotatedBitmap.draw(sourceBitmap, flashMatrix);
      sourceBitmap = rotatedBitmap;
    }
    let flippedX = model.zoomX < 0 !== model.flipX;
    let flippedY = model.zoomY < 0 !== model.flipY;
    let scaledWidth = (model.stretchedX ? windowModel.width : sourceBitmap.width) * model.zoomX;
    let scaledHeight = (model.stretchedY ? windowModel.height : sourceBitmap.height) * model.zoomY;
    let drawWidth = Math.abs(scaledWidth);
    let drawHeight = Math.abs(scaledHeight);
    let columnCount = model.wrapX ? Math.floor(windowModel.width / drawWidth) + 2 : 1;
    let rowCount = model.wrapY ? Math.floor(windowModel.height / drawHeight) + 2 : 1;
    switch (
      ((BitmapDataRenderer.MATRIX.a = (drawWidth / sourceBitmap.width) * (flippedX ? -1 : 1)),
      (BitmapDataRenderer.MATRIX.d = (drawHeight / sourceBitmap.height) * (flippedY ? -1 : 1)),
      model.pivotPoint)
    ) {
      case PivotPoint.TOP_LEFT:
      case PivotPoint.CENTER_LEFT:
      case PivotPoint.BOTTOM_LEFT:
        BitmapDataRenderer.MATRIX.tx = flippedX ? drawWidth : 0;
        break;
      case PivotPoint.TOP_CENTER:
      case PivotPoint.CENTER:
      case PivotPoint.BOTTOM_CENTER:
        BitmapDataRenderer.MATRIX.tx = Math.trunc((windowModel.width - drawWidth) / 2) + (flippedX ? drawWidth : 0);
        break;
      case PivotPoint.TOP_RIGHT:
      case PivotPoint.CENTER_RIGHT:
      case PivotPoint.BOTTOM_RIGHT:
        BitmapDataRenderer.MATRIX.tx = flippedX ? windowModel.width : windowModel.width - drawWidth;
        break;
    }
    let startX = BitmapDataRenderer.MATRIX.tx;
    for (; model.wrapX && startX > 0;) startX -= drawWidth;
    switch (model.pivotPoint) {
      case PivotPoint.TOP_LEFT:
      case PivotPoint.TOP_CENTER:
      case PivotPoint.TOP_RIGHT:
        BitmapDataRenderer.MATRIX.ty = flippedY ? drawHeight : 0;
        break;
      case PivotPoint.CENTER_LEFT:
      case PivotPoint.CENTER:
      case PivotPoint.CENTER_RIGHT:
        BitmapDataRenderer.MATRIX.ty = Math.trunc((windowModel.height - drawHeight) / 2) + (flippedY ? drawHeight : 0);
        break;
      case PivotPoint.BOTTOM_LEFT:
      case PivotPoint.BOTTOM_CENTER:
      case PivotPoint.BOTTOM_RIGHT:
        BitmapDataRenderer.MATRIX.ty = flippedY ? windowModel.height : windowModel.height - drawHeight;
        break;
    }
    let startY = BitmapDataRenderer.MATRIX.ty;
    for (; model.wrapY && startY > 0;) startY -= drawHeight;
    bitmapData.lock();
    BitmapDataRenderer.MATRIX.ty = startY;
    for (let i = 0; i < rowCount; i++) {
      BitmapDataRenderer.MATRIX.tx = startX;
      for (let j = 0; j < columnCount; j++) {
        if (BitmapDataRenderer.ETCHING_COLOR_TRANSFORM.alphaMultiplier >= 0.001) {
          BitmapDataRenderer.MATRIX.tx += model.etchingPoint.x;
          BitmapDataRenderer.MATRIX.ty += model.etchingPoint.y;
          bitmapData.draw(
            sourceBitmap,
            BitmapDataRenderer.MATRIX,
            BitmapDataRenderer.ETCHING_COLOR_TRANSFORM,
            null,
            null,
            false,
          );
          BitmapDataRenderer.MATRIX.tx -= model.etchingPoint.x;
          BitmapDataRenderer.MATRIX.ty -= model.etchingPoint.y;
        }
        bitmapData.draw(sourceBitmap, BitmapDataRenderer.MATRIX, null, null, null, false);
        BitmapDataRenderer.MATRIX.tx += drawWidth;
      }
      BitmapDataRenderer.MATRIX.ty += drawHeight;
    }
    bitmapData.unlock();
    if (filteredBitmap != null && filteredBitmap !== bitmapData2 && filteredBitmap !== rotatedBitmap) {
      filteredBitmap.dispose();
    }
    rotatedBitmap?.dispose();
  }
  isStateDrawable(state) {
    return state === 0;
  }
};
