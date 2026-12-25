var BITMAP_DATA_BRAND = Symbol.for("habbo.flash.BitmapData");
var IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([16909060]).buffer)[0] === 4;
var BitmapData = class BitmapData {
  static {
    __name(this, "BitmapData");
  }
  static DEFAULT_QUALITY = 2;
  static EMPTY_PIXELS = new Uint32Array(0);
  static MAX_POOLED_SURFACE_COUNT = 256;
  static MAX_POOLED_SURFACE_AREA = 4096;
  static _surfacePool = new Map();
  static fromRgbaBytes(width, height, rgbaBytes) {
    let uninitialized = BitmapData.createUninitialized(width, height, true);
    uninitialized.writeRgbaBytes(rgbaBytes);
    return uninitialized;
  }
  static fromNativePixels(width, height, pixels, transparent = true) {
    let uninitialized = BitmapData.createUninitialized(width, height, transparent);
    uninitialized.writeNativePixels(pixels);
    return uninitialized;
  }
  static fromTexture(texture) {
    let canvas = extractTextureCanvas(texture);
    let context = canvas == null ? null : getCanvasContext2d(canvas);
    if (canvas == null || context == null) throw new Error("BitmapData texture extraction requires a native renderer");
    return BitmapData.fromRgbaBytes(
      canvas.width,
      canvas.height,
      context.getImageData(0, 0, canvas.width, canvas.height).data,
    );
  }
  static fromPixelWriter(width, height, writePixels, transparent = true, fillColor = 0) {
    let uninitialized = BitmapData.createUninitialized(width, height, transparent, fillColor);
    uninitialized.syncPixelsFromCanvas();
    writePixels(uninitialized._pixels, uninitialized.width, uninitialized.height);
    uninitialized.markAllPixelsDirty();
    return uninitialized;
  }
  static fromPixelWriterToCanvas(width, height, writePixels) {
    let bitmapData = BitmapData.fromPixelWriter(width, height, writePixels);
    if (bitmapData._context != null) {
      bitmapData.flushPixelsToCanvas();
      bitmapData.markCanvasDirty(0, 0, bitmapData.width, bitmapData.height);
    }
    return bitmapData;
  }
  static createUninitialized(width, height, transparent, fillColor = 0) {
    return new BitmapData(width, height, transparent, fillColor, true, false);
  }
  static normalizeDimension(dimension) {
    return Number.isFinite(dimension) ? Math.max(1, Math.trunc(dimension)) : 1;
  }
  width;
  height;
  transparent;
  _isDisposed = false;
  _pixels;
  _fillPixel;
  _surfaceCanvas;
  _context;
  _surfaceImageData = null;
  _surfaceTexture;
  _pixelsDirty = false;
  _canvasDirty = false;
  _textureDirty = false;
  _lockCount = 0;
  _pixelDirtyLeft = 0;
  _pixelDirtyTop = 0;
  _pixelDirtyRight = 0;
  _pixelDirtyBottom = 0;
  _canvasDirtyLeft = 0;
  _canvasDirtyTop = 0;
  _canvasDirtyRight = 0;
  _canvasDirtyBottom = 0;
  constructor(width, height, transparent = true, fillColor = 4294967295, createTexture = true, applyFill = true) {
    if (!IS_LITTLE_ENDIAN) throw new Error("BitmapData browser bridge requires a little-endian platform.");
    Object.defineProperty(this, BITMAP_DATA_BRAND, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
    this.width = BitmapData.normalizeDimension(width);
    this.height = BitmapData.normalizeDimension(height);
    this.transparent = transparent;
    this._fillPixel = this.argbToNativePixel(fillColor >>> 0);
    this._surfaceCanvas = createCanvasSurface(this.width, this.height);
    this._context = getCanvasContext2d(this._surfaceCanvas);
    this._surfaceTexture =
      this._surfaceCanvas && createTexture ? createCanvasTexture(this._surfaceCanvas) : Texture.EMPTY;
    this._pixels = BitmapData.EMPTY_PIXELS;
    if (applyFill && this._context != null && this._fillPixel >>> 24 === 255) {
      this._context.save();
      this._context.fillStyle = this.getCanvasFillStyle(fillColor);
      this._context.fillRect(0, 0, this.width, this.height);
      this._context.restore();
    } else {
      if (applyFill && this._fillPixel >>> 24) {
        this.syncPixelsFromCanvas();
        this.markAllPixelsDirty();
        this.flushPixelsToCanvas();
      }
    }
  }
  static [Symbol.hasInstance](value) {
    return typeof value == "object" && value !== null && value[BITMAP_DATA_BRAND] === true;
  }
  get rect() {
    return new FlashRectangle(0, 0, this.width, this.height);
  }
  get disposed() {
    return this._isDisposed;
  }
  get texture() {
    return this._isDisposed
      ? Texture.EMPTY
      : (this._surfaceTexture === Texture.EMPTY &&
          this._surfaceCanvas != null &&
          ((this._surfaceTexture = createCanvasTexture(this._surfaceCanvas)), (this._textureDirty = true)),
        this.flushPixelsToCanvas(),
        this.updateTextureSource(),
        this._surfaceTexture);
  }
  lock() {
    this._lockCount += 1;
  }
  unlock() {
    if (!(this._lockCount > 0 && ((this._lockCount -= 1), this._lockCount > 0))) {
      this.flushPixelsToCanvas();
      this.updateTextureSource();
    }
  }
  dispose() {
    if (!this._isDisposed) {
      this._isDisposed = true;
      if (this._surfaceTexture !== Texture.EMPTY) {
        this._surfaceTexture.destroy(true);
      }
      this._surfaceTexture = Texture.EMPTY;
      this._pixels = BitmapData.EMPTY_PIXELS;
      if (this._surfaceCanvas != null) {
        this._surfaceCanvas.width = 0;
        this._surfaceCanvas.height = 0;
      }
      this._surfaceCanvas = null;
      this._context = null;
      this._surfaceImageData = null;
    }
  }
  setPixel(x, y, color) {
    this.setPixel32(x, y, (this.getPixel32(x, y) & 4278190080) | (color & 16777215));
  }
  threshold(
    sourceBitmapData,
    sourceRect,
    destPoint,
    operation,
    threshold,
    color = 0,
    mask = 4294967295,
    copySource = false,
  ) {
    if (sourceBitmapData == null || sourceRect == null || destPoint == null || operation == null)
      throw new TypeError("Null threshold argument");
    let compare;
    switch (operation) {
      case "<":
        compare = __name((sourceValue, thresholdValue) => sourceValue < thresholdValue, "compare");
        break;
      case "<=":
        compare = __name((sourceValue, thresholdValue) => sourceValue <= thresholdValue, "compare");
        break;
      case ">":
        compare = __name((sourceValue, thresholdValue) => sourceValue > thresholdValue, "compare");
        break;
      case ">=":
        compare = __name((sourceValue, thresholdValue) => sourceValue >= thresholdValue, "compare");
        break;
      case "==":
        compare = __name((sourceValue, thresholdValue) => sourceValue === thresholdValue, "compare");
        break;
      case "!=":
        compare = __name((sourceValue, thresholdValue) => sourceValue !== thresholdValue, "compare");
        break;
      default:
        throw new ArgumentError("Invalid threshold operation");
    }
    this.syncPixelsFromCanvas();
    sourceBitmapData.syncPixelsFromCanvas();
    let sourceX = sourceRect.x | 0;
    let sourceY = sourceRect.y | 0;
    let destX = destPoint.x | 0;
    let destY = destPoint.y | 0;
    let startX = Math.max(0, -sourceX, -destX);
    let startY = Math.max(0, -sourceY, -destY);
    let endX = Math.min(sourceRect.width | 0, sourceBitmapData.width - sourceX, this.width - destX);
    let endY = Math.min(sourceRect.height | 0, sourceBitmapData.height - sourceY, this.height - destY);
    let maskedThreshold = (threshold & mask) >>> 0;
    let sourcePixels = sourceBitmapData === this ? sourceBitmapData._pixels.slice() : sourceBitmapData._pixels;
    let nativeColor = this.argbToNativePixel(color >>> 0);
    let count = 0;
    for (let i = startY; i < endY; i++)
      for (let j = startX; j < endX; j++) {
        let sourceArgb = sourceBitmapData.nativePixelToArgb(
          sourcePixels[(sourceY + i) * sourceBitmapData.width + sourceX + j],
        );
        let destIndex = (destY + i) * this.width + destX + j;
        if (compare((sourceArgb & mask) >>> 0, maskedThreshold)) {
          this._pixels[destIndex] = nativeColor;
          count++;
        } else {
          if (copySource) {
            this._pixels[destIndex] = this.argbToNativePixel(sourceArgb);
          }
        }
      }
    this.markPixelsDirty(destX + startX, destY + startY, endX - startX, endY - startY);
    return count >>> 0;
  }
  getPixel(x, y) {
    return this.getPixel32(x, y) & 16777215;
  }
  setPixel32(x, y, color) {
    this.syncPixelsFromCanvas();
    !(x < 0 || y < 0 || x >= this.width || y >= this.height) &&
      ((this._pixels[y * this.width + x] = this.argbToNativePixel(color >>> 0)), this.markPixelDirtyAt(x, y));
  }
  getPixel32(x, y) {
    this.syncPixelsFromCanvas();
    return x < 0 || y < 0 || x >= this.width || y >= this.height
      ? 0
      : this.nativePixelToArgb(this._pixels[y * this.width + x] ?? 0);
  }
  getColorBoundsRect(mask, color, findColor = true) {
    this.syncPixelsFromCanvas();
    let minX = this.width;
    let minY = this.height;
    let maxX = -1;
    let maxY = -1;
    for (let i = 0; i < this.height; i++)
      for (let j = 0; j < this.width; j++)
        if (((this.nativePixelToArgb(this._pixels[i * this.width + j]) & mask) >>> 0 === color >>> 0) === findColor) {
          minX = Math.min(minX, j);
          maxX = Math.max(maxX, j);
          minY = Math.min(minY, i);
          maxY = i;
        }
    return maxX < minX ? new FlashRectangle() : new FlashRectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);
  }
  getVector(rect) {
    this.syncPixelsFromCanvas();
    let left = Math.max(0, Math.floor(rect.x));
    let top = Math.max(0, Math.floor(rect.y));
    let right = Math.min(this.width, Math.ceil(rect.right));
    let bottom = Math.min(this.height, Math.ceil(rect.bottom));
    if (left >= right || top >= bottom) return [];
    let width = right - left;
    let uint32Array = new Uint32Array((bottom - top) * width);
    let offset = 0;
    for (let i = top; i < bottom; i++) {
      let start = i * this.width + left;
      let end = start + width;
      uint32Array.set(this._pixels.subarray(start, end), offset);
      offset += width;
    }
    return Array.from(uint32Array, (nativePixel) => this.nativePixelToArgb(nativePixel >>> 0));
  }
  setVector(rect, vector) {
    this.syncPixelsFromCanvas();
    let left = Math.max(0, Math.floor(rect.x));
    let top = Math.max(0, Math.floor(rect.y));
    let right = Math.min(this.width, Math.ceil(rect.right));
    let bottom = Math.min(this.height, Math.ceil(rect.bottom));
    if (left >= right || top >= bottom) return;
    let pixels = Uint32Array.from(vector, (value) => this.argbToNativePixel(Number(value ?? 0) >>> 0));
    let width = right - left;
    let offset = 0;
    for (let i = top; i < bottom; i++) {
      let start = i * this.width + left;
      let row = pixels.subarray(offset, offset + width);
      this._pixels.set(row, start);
      offset += width;
    }
    this.markPixelsDirty(left, top, right - left, bottom - top);
  }
  getPixels(rect) {
    let byteArray = new ByteArray();
    for (let pixel of this.getVector(rect)) byteArray.writeUnsignedInt(pixel);
    byteArray.position = 0;
    return byteArray;
  }
  setPixels(rect, byteArray) {
    let clippedRect = rect.intersection(this.rect);
    let pixelCount =
      Math.max(0, Math.ceil(clippedRect.right) - Math.floor(clippedRect.x)) *
      Math.max(0, Math.ceil(clippedRect.bottom) - Math.floor(clippedRect.y));
    if (byteArray.bytesAvailable < pixelCount * 4) throw new RangeError("Insufficient pixel data.");
    let uint32Array = new Uint32Array(pixelCount);
    for (let i = 0; i < pixelCount; i++) uint32Array[i] = byteArray.readUnsignedInt();
    this.setVector(clippedRect, uint32Array);
  }
  clone() {
    if (this._pixels === BitmapData.EMPTY_PIXELS && !this._canvasDirty && !this._isDisposed)
      return new BitmapData(this.width, this.height, this.transparent, this.nativePixelToArgb(this._fillPixel));
    this.syncPixelsFromCanvas();
    let bitmapData = new BitmapData(this.width, this.height, this.transparent, 0);
    bitmapData.syncPixelsFromCanvas();
    bitmapData._pixels.set(this._pixels);
    bitmapData.markPixelsDirty(0, 0, bitmapData.width, bitmapData.height);
    return bitmapData;
  }
  hitTest(firstPoint, alphaThreshold, secondPoint) {
    let localX = Math.floor(secondPoint.x - firstPoint.x);
    let localY = Math.floor(secondPoint.y - firstPoint.y);
    return localX < 0 || localY < 0 || localX >= this.width || localY >= this.height
      ? false
      : this.transparent
        ? ((this.getPixel32(localX, localY) >>> 24) & 255) >= (alphaThreshold & 255)
        : true;
  }
  createOpaqueMaskIfUnchanged() {
    return this._isDisposed || this._pixelsDirty || this._textureDirty ? null : this.createAlphaHitMask(255);
  }
  createAlphaHitMask(alphaThreshold = 128) {
    this.syncPixelsFromCanvas();
    let threshold = Math.max(0, Math.min(255, alphaThreshold | 0));
    let pixelCount = this.width * this.height;
    let uint32Array = new Uint32Array(Math.ceil(pixelCount / 32));
    for (let i = 0; i < pixelCount; i++) {
      if ((((this._pixels[i] ?? 0) >>> 24) & 255) < threshold) continue;
      let bit = i % 32;
      let wordIndex = (i / 32) | 0;
      uint32Array[wordIndex] |= 1 << bit;
    }
    return uint32Array;
  }
  fillRect(rect, color) {
    let left = Math.max(0, rect.x | 0);
    let top = Math.max(0, rect.y | 0);
    let right = Math.min(this.width, Math.ceil(rect.x + rect.width));
    let bottom = Math.min(this.height, Math.ceil(rect.y + rect.height));
    if (left >= right || top >= bottom) return;
    if (this._context != null && !this._pixelsDirty) {
      this._context.save();
      this._context.beginPath();
      this._context.rect(left, top, right - left, bottom - top);
      this._context.clip();
      this._context.globalCompositeOperation = "copy";
      this._context.fillStyle = this.getCanvasFillStyle(color >>> 0);
      this._context.fillRect(left, top, right - left, bottom - top);
      this._context.restore();
      this.markCanvasDirty(left, top, right - left, bottom - top);
      return;
    }
    this.syncPixelsFromCanvas();
    let nativeColor = this.argbToNativePixel(color >>> 0);
    for (let i = top; i < bottom; i++) {
      let start = i * this.width + left;
      let end = i * this.width + right;
      this._pixels.fill(nativeColor, start, end);
    }
    this.markPixelsDirty(left, top, right - left, bottom - top);
  }
  copyPixels(sourceBitmapData, sourceRect, destPoint, alphaBitmapData, alphaPoint, mergeAlpha = false) {
    let blendOntoOpaque = alphaBitmapData == null && !mergeAlpha && sourceBitmapData.transparent && !this.transparent;
    let sourceX = Math.max(0, sourceRect.x | 0);
    let sourceY = Math.max(0, sourceRect.y | 0);
    let width = Math.max(0, sourceRect.width | 0);
    let height = Math.max(0, sourceRect.height | 0);
    let destX = destPoint.x | 0;
    let destY = destPoint.y | 0;
    if (width <= 0 || height <= 0) return;
    if (
      alphaBitmapData == null &&
      (this.flushPixelsToCanvas(),
      sourceBitmapData.flushPixelsToCanvas(),
      this._context != null && sourceBitmapData._surfaceCanvas != null)
    ) {
      if (
        mergeAlpha &&
        sourceX === 0 &&
        sourceY === 0 &&
        width === sourceBitmapData.width &&
        height === sourceBitmapData.height &&
        this._context.globalCompositeOperation === "source-over"
      ) {
        this._context.drawImage(sourceBitmapData._surfaceCanvas, destX, destY);
        this.markCanvasDirty(destX, destY, width, height);
        return;
      }
      this._context.save();
      this._context.imageSmoothingEnabled = false;
      this._context.beginPath();
      this._context.rect(destX, destY, width, height);
      this._context.clip();
      this._context.globalCompositeOperation = blendOntoOpaque || mergeAlpha ? "source-over" : "copy";
      this._context.drawImage(
        sourceBitmapData._surfaceCanvas,
        sourceX,
        sourceY,
        width,
        height,
        destX,
        destY,
        width,
        height,
      );
      this._context.restore();
      this.markCanvasDirty(destX, destY, width, height);
      return;
    }
    this.syncPixelsFromCanvas();
    sourceBitmapData.syncPixelsFromCanvas();
    alphaBitmapData?.syncPixelsFromCanvas();
    let clippedSourceX = sourceX;
    let clippedSourceY = sourceY;
    let clippedWidth = width;
    let clippedHeight = height;
    let alphaX = (alphaPoint?.x ?? 0) | 0;
    let alphaY = (alphaPoint?.y ?? 0) | 0;
    if (destX < 0) {
      let overflowX = -destX;
      clippedSourceX += overflowX;
      alphaX += overflowX;
      clippedWidth -= overflowX;
      destX = 0;
    }
    if (destY < 0) {
      let overflowY = -destY;
      clippedSourceY += overflowY;
      alphaY += overflowY;
      clippedHeight -= overflowY;
      destY = 0;
    }
    clippedWidth = Math.min(clippedWidth, sourceBitmapData.width - clippedSourceX, this.width - destX);
    clippedHeight = Math.min(clippedHeight, sourceBitmapData.height - clippedSourceY, this.height - destY);
    if (alphaBitmapData != null) {
      clippedWidth = Math.min(clippedWidth, alphaBitmapData.width - alphaX);
      clippedHeight = Math.min(clippedHeight, alphaBitmapData.height - alphaY);
    }
    if (!(clippedWidth <= 0 || clippedHeight <= 0)) {
      for (let i = 0; i < clippedHeight; i++) {
        let sourceRow = (clippedSourceY + i) * sourceBitmapData.width;
        let destRow = (destY + i) * this.width;
        let alphaRow = alphaBitmapData != null ? (alphaY + i) * alphaBitmapData.width : 0;
        for (let j = 0; j < clippedWidth; j++) {
          let sourceIndex = sourceRow + clippedSourceX + j;
          let destIndex = destRow + destX + j;
          let sourcePixel = sourceBitmapData._pixels[sourceIndex] ?? 0;
          if (alphaBitmapData != null) {
            let alphaPixel = alphaBitmapData._pixels[alphaRow + alphaX + j] ?? 0;
            sourcePixel = (sourcePixel & 16777215) | (alphaPixel & 4278190080);
          }
          this._pixels[destIndex] =
            mergeAlpha || blendOntoOpaque
              ? this.blendPixelOver(sourcePixel, this._pixels[destIndex] ?? 0)
              : sourcePixel;
        }
      }
      this.markPixelsDirty(destX, destY, clippedWidth, clippedHeight);
    }
  }
  copyChannel(sourceBitmapData, sourceRect, destPoint, sourceChannel, destChannel) {
    this.syncPixelsFromCanvas();
    sourceBitmapData.syncPixelsFromCanvas();
    let channelShift = this.getChannelShift(sourceChannel);
    let destChannelShift = this.getChannelShift(destChannel);
    let sourceX = Math.max(0, sourceRect.x | 0);
    let sourceY = Math.max(0, sourceRect.y | 0);
    let width = Math.max(0, sourceRect.width | 0);
    let height = Math.max(0, sourceRect.height | 0);
    if (width <= 0 || height <= 0 || channelShift == null || destChannelShift == null) return;
    let clippedSourceX = sourceX;
    let clippedSourceY = sourceY;
    let destX = destPoint.x | 0;
    let destY = destPoint.y | 0;
    let copyWidth = width;
    let copyHeight = height;
    if (destX < 0) {
      let overflowX = -destX;
      clippedSourceX += overflowX;
      copyWidth -= overflowX;
      destX = 0;
    }
    if (destY < 0) {
      let overflowY = -destY;
      clippedSourceY += overflowY;
      copyHeight -= overflowY;
      destY = 0;
    }
    copyWidth = Math.min(copyWidth, sourceBitmapData.width - clippedSourceX, this.width - destX);
    copyHeight = Math.min(copyHeight, sourceBitmapData.height - clippedSourceY, this.height - destY);
    if (copyWidth <= 0 || copyHeight <= 0) return;
    let destMask = ~(255 << destChannelShift);
    for (let i = 0; i < copyHeight; i++) {
      let sourceRow = (clippedSourceY + i) * sourceBitmapData.width;
      let destRow = (destY + i) * this.width;
      for (let j = 0; j < copyWidth; j++) {
        let sourceIndex = sourceRow + clippedSourceX + j;
        let destIndex = destRow + destX + j;
        let sourcePixel = sourceBitmapData._pixels[sourceIndex] ?? 0;
        let destPixel = this._pixels[destIndex] ?? 0;
        let channelValue = (sourcePixel >>> channelShift) & 255;
        this._pixels[destIndex] = (destPixel & destMask) | (channelValue << destChannelShift);
      }
    }
    this.markPixelsDirty(destX, destY, copyWidth, copyHeight);
  }
  paletteMap(sourceBitmapData, sourceRect, destPoint, redArray, greenArray, blueArray, alphaArray) {
    this.syncPixelsFromCanvas();
    sourceBitmapData.syncPixelsFromCanvas();
    let sourceX = Math.max(0, sourceRect.x | 0);
    let sourceY = Math.max(0, sourceRect.y | 0);
    let destX = destPoint.x | 0;
    let destY = destPoint.y | 0;
    let width = Math.max(0, sourceRect.width | 0);
    let height = Math.max(0, sourceRect.height | 0);
    if (!(width <= 0 || height <= 0)) {
      if (destX < 0) {
        let overflowX = -destX;
        sourceX += overflowX;
        width -= overflowX;
        destX = 0;
      }
      if (destY < 0) {
        let overflowY = -destY;
        sourceY += overflowY;
        height -= overflowY;
        destY = 0;
      }
      width = Math.min(width, sourceBitmapData.width - sourceX, this.width - destX);
      height = Math.min(height, sourceBitmapData.height - sourceY, this.height - destY);
      if (!(width <= 0 || height <= 0)) {
        for (let i = 0; i < height; i++) {
          let sourceRow = (sourceY + i) * sourceBitmapData.width;
          let destRow = (destY + i) * this.width;
          for (let j = 0; j < width; j++) {
            let sourcePixel = sourceBitmapData._pixels[sourceRow + sourceX + j] ?? 0;
            let red = sourcePixel & 255;
            let green = (sourcePixel >>> 8) & 255;
            let blue = (sourcePixel >>> 16) & 255;
            let alpha = (sourcePixel >>> 24) & 255;
            let argb =
              ((redArray != null ? Number(redArray[red] ?? 0) >>> 0 : red << 16) +
                (greenArray != null ? Number(greenArray[green] ?? 0) >>> 0 : green << 8) +
                (blueArray != null ? Number(blueArray[blue] ?? 0) >>> 0 : blue) +
                (alphaArray != null ? Number(alphaArray[alpha] ?? 0) >>> 0 : alpha << 24)) >>>
              0;
            this._pixels[destRow + destX + j] = this.argbToNativePixel(argb);
          }
        }
        this.markPixelsDirty(destX, destY, width, height);
      }
    }
  }
  draw(source, matrix, colorTransform, blendMode, clipRect, smoothing = false) {
    this.flushPixelsToCanvas();
    let context = this._context;
    let activeColorTransform =
      colorTransform != null && !this.isIdentityColorTransform(colorTransform) ? colorTransform : null;
    if (
      source instanceof TextField &&
      context != null &&
      (!blendMode || blendMode === BlendMode.NORMAL) &&
      (matrix?.a ?? 1) === 1 &&
      (matrix?.d ?? 1) === 1 &&
      !(matrix?.b ?? 0) &&
      !(matrix?.c ?? 0) &&
      source.drawNativeTextInto(context, matrix?.tx ?? 0, matrix?.ty ?? 0, activeColorTransform, clipRect ?? null)
    ) {
      this.markCanvasDirty(matrix?.tx ?? 0, matrix?.ty ?? 0, source.width, source.height);
      return;
    }
    let nativeColorTransform =
      source instanceof TextField && activeColorTransform != null && source.canDrawNativeDirect()
        ? activeColorTransform
        : null;
    let drawSource = this.resolveDrawSource(
      source,
      nativeColorTransform,
      !blendMode || blendMode === BlendMode.NORMAL ? matrix : void 0,
    );
    let surface = drawSource?.surface ?? null;
    let surfaceOffsetX = drawSource?.surfaceOffsetX ?? 0;
    let surfaceOffsetY = drawSource?.surfaceOffsetY ?? 0;
    let temporaryBitmapData = drawSource?.temporaryBitmapData ?? null;
    let tintedSurface = null;
    let drawMatrix =
      surfaceOffsetX !== 0 || surfaceOffsetY !== 0
        ? new FlashMatrix(
            matrix?.a ?? 1,
            matrix?.b ?? 0,
            matrix?.c ?? 0,
            matrix?.d ?? 1,
            (matrix?.tx ?? 0) + (matrix?.a ?? 1) * surfaceOffsetX + (matrix?.c ?? 0) * surfaceOffsetY,
            (matrix?.ty ?? 0) + (matrix?.b ?? 0) * surfaceOffsetX + (matrix?.d ?? 1) * surfaceOffsetY,
          )
        : matrix;
    try {
      if (activeColorTransform != null && nativeColorTransform == null && surface != null) {
        tintedSurface = this.createTransformedSurfaceEntry(surface, activeColorTransform);
      }
      let drawSurface = tintedSurface?.surface ?? surface;
      if (context == null || drawSurface == null) return;
      let alpha =
        activeColorTransform != null &&
        nativeColorTransform == null &&
        this.isAlphaOnlyColorTransform(activeColorTransform)
          ? Math.max(0, Math.min(1, activeColorTransform.alphaMultiplier))
          : 1;
      let compositeOperation = this.toCanvasCompositeOperation(blendMode);
      let alignedRect =
        source instanceof BitmapData && clipRect == null
          ? BitmapData.computeAxisAlignedDrawRect(this.width, this.height, source.width, source.height, drawMatrix)
          : null;
      let blendStrategy = this.resolveSpecialBlendStrategy(blendMode, alpha);
      let blendRect = clipRect ?? alignedRect;
      if (source instanceof BitmapData && blendRect != null)
        switch (blendStrategy.type) {
          case "native-derived":
            if (this.drawNativeDerivedBlend(drawSurface, drawMatrix, blendRect, blendStrategy.blendMode)) return;
            break;
          case "cpu-fallback":
            if (this.drawCpuFallbackBlend(source, drawMatrix, blendRect, alpha, blendStrategy.blendMode)) return;
            break;
        }
      if (
        source instanceof BitmapData &&
        ((clipRect != null &&
          this.drawAxisAlignedClipped(drawSurface, drawMatrix, clipRect, smoothing, alpha, compositeOperation)) ||
          (alignedRect != null &&
            this.drawAxisAlignedClipped(drawSurface, drawMatrix, alignedRect, smoothing, alpha, compositeOperation)))
      )
        return;
      context.save();
      context.imageSmoothingEnabled = smoothing;
      if (clipRect != null) {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.beginPath();
        context.rect(clipRect.x, clipRect.y, clipRect.width, clipRect.height);
        context.clip();
      }
      context.setTransform(
        drawMatrix?.a ?? 1,
        drawMatrix?.b ?? 0,
        drawMatrix?.c ?? 0,
        drawMatrix?.d ?? 1,
        drawMatrix?.tx ?? 0,
        drawMatrix?.ty ?? 0,
      );
      context.globalAlpha = alpha;
      context.globalCompositeOperation = compositeOperation;
      context.drawImage(drawSurface, 0, 0);
      context.restore();
      if (clipRect != null) {
        this.markCanvasDirty(clipRect.x, clipRect.y, clipRect.width, clipRect.height);
      } else {
        this.markCanvasDirty(0, 0, this.width, this.height);
      }
    } finally {
      if (tintedSurface != null) {
        BitmapData.releaseSurfaceEntry(tintedSurface);
      }
      temporaryBitmapData?.dispose();
    }
  }
  static computeAxisAlignedDrawRect(destWidth, destHeight, sourceWidth, sourceHeight, matrix) {
    let matrixA = matrix?.a ?? 1;
    let matrixB = matrix?.b ?? 0;
    let matrixC = matrix?.c ?? 0;
    let matrixD = matrix?.d ?? 1;
    let tx = matrix?.tx ?? 0;
    let ty = matrix?.ty ?? 0;
    if (matrixB !== 0 || matrixC !== 0 || matrixD !== 1 || (matrixA !== 1 && matrixA !== -1)) return null;
    let left = matrixA === -1 ? tx - sourceWidth : tx;
    let right = matrixA === -1 ? tx : tx + sourceWidth;
    let top = ty;
    let bottom = ty + sourceHeight;
    let clippedLeft = Math.max(0, left);
    let clippedTop = Math.max(0, top);
    let clippedRight = Math.min(destWidth, right);
    let clippedBottom = Math.min(destHeight, bottom);
    return clippedRight <= clippedLeft || clippedBottom <= clippedTop
      ? null
      : new FlashRectangle(clippedLeft, clippedTop, clippedRight - clippedLeft, clippedBottom - clippedTop);
  }
  drawNativeDerivedBlend(surface, matrix, clipRect, blendMode) {
    if (clipRect == null || this._context == null) return false;
    let matrixA = matrix?.a ?? 1;
    let matrixB = matrix?.b ?? 0;
    let matrixC = matrix?.c ?? 0;
    let matrixD = matrix?.d ?? 1;
    let tx = matrix?.tx ?? 0;
    let ty = matrix?.ty ?? 0;
    if (matrixA !== 1 || matrixB !== 0 || matrixC !== 0 || matrixD !== 1) return false;
    let x = Math.max(0, Math.floor(clipRect.x));
    let y = Math.max(0, Math.floor(clipRect.y));
    let width = Math.max(0, Math.ceil(clipRect.width));
    let height = Math.max(0, Math.ceil(clipRect.height));
    let sourceX = Math.floor(clipRect.x - tx);
    let sourceY = Math.floor(clipRect.y - ty);
    if (width <= 0 || height <= 0) return false;
    switch (blendMode) {
      case BlendMode.INVERT: {
        let croppedSurface = this.cropSurface(surface, sourceX, sourceY, width, height);
        if (croppedSurface == null) return false;
        let tintedSurface = this.createTintedSurface(croppedSurface, 16777215);
        return tintedSurface == null ? false : this.compositeSurface(tintedSurface, x, y, width, height, "difference");
      }
      default:
        return false;
    }
  }
  drawCpuFallbackBlend(source, matrix, clipRect, alpha, blendMode) {
    if (clipRect == null) return false;
    let matrixA = matrix?.a ?? 1;
    let matrixB = matrix?.b ?? 0;
    let matrixC = matrix?.c ?? 0;
    let matrixD = matrix?.d ?? 1;
    let tx = matrix?.tx ?? 0;
    let ty = matrix?.ty ?? 0;
    if (matrixA !== 1 || matrixB !== 0 || matrixC !== 0 || matrixD !== 1) return false;
    let x = Math.max(0, Math.floor(clipRect.x));
    let y = Math.max(0, Math.floor(clipRect.y));
    let width = Math.max(0, Math.ceil(clipRect.width));
    let height = Math.max(0, Math.ceil(clipRect.height));
    let sourceX = Math.floor(clipRect.x - tx);
    let sourceY = Math.floor(clipRect.y - ty);
    if (
      width <= 0 ||
      height <= 0 ||
      sourceX < 0 ||
      sourceY < 0 ||
      sourceX + width > source.width ||
      sourceY + height > source.height
    )
      return false;
    this.syncPixelsFromCanvas();
    source.syncPixelsFromCanvas();
    let alphaScale = Math.max(0, Math.min(255, Math.round(alpha * 255)));
    for (let i = 0; i < height; i += 1) {
      let sourceRow = (sourceY + i) * source.width;
      let destRow = (y + i) * this.width;
      for (let j = 0; j < width; j += 1) {
        let sourcePixel = source._pixels[sourceRow + sourceX + j] ?? 0;
        let sourceAlpha = (sourcePixel >>> 24) & 255;
        if (sourceAlpha <= 0) continue;
        let blendAlpha = Math.max(0, Math.min(255, Math.round((sourceAlpha * alphaScale) / 255)));
        if (blendAlpha <= 0) continue;
        let destIndex = destRow + x + j;
        let destPixel = this._pixels[destIndex] ?? 0;
        let destAlpha = (destPixel >>> 24) & 255;
        let destBlue = (destPixel >>> 16) & 255;
        let destGreen = (destPixel >>> 8) & 255;
        let destRed = destPixel & 255;
        let resultRed = destRed;
        let resultGreen = destGreen;
        let resultBlue = destBlue;
        switch (blendMode) {
          case BlendMode.SUBTRACT: {
            let sourceBlue = (sourcePixel >>> 16) & 255;
            let sourceGreen = (sourcePixel >>> 8) & 255;
            let sourceRed = sourcePixel & 255;
            resultRed = clampColorChannel(destRed - Math.round((sourceRed * blendAlpha) / 255));
            resultGreen = clampColorChannel(destGreen - Math.round((sourceGreen * blendAlpha) / 255));
            resultBlue = clampColorChannel(destBlue - Math.round((sourceBlue * blendAlpha) / 255));
            break;
          }
          case BlendMode.INVERT:
            resultRed = Math.round((destRed * (255 - blendAlpha) + (255 - destRed) * blendAlpha) / 255);
            resultGreen = Math.round((destGreen * (255 - blendAlpha) + (255 - destGreen) * blendAlpha) / 255);
            resultBlue = Math.round((destBlue * (255 - blendAlpha) + (255 - destBlue) * blendAlpha) / 255);
            break;
        }
        let resultAlpha = this.transparent
          ? clampColorChannel(blendAlpha + Math.round((destAlpha * (255 - blendAlpha)) / 255))
          : 255;
        this._pixels[destIndex] = ((resultAlpha << 24) | (resultBlue << 16) | (resultGreen << 8) | resultRed) >>> 0;
      }
    }
    this.markPixelsDirty(x, y, width, height);
    return true;
  }
  drawAxisAlignedClipped(surface, matrix, clipRect, smoothing, alpha, compositeOperation) {
    if (this._context == null) return false;
    let matrixA = matrix?.a ?? 1;
    let matrixB = matrix?.b ?? 0;
    let matrixC = matrix?.c ?? 0;
    let matrixD = matrix?.d ?? 1;
    let tx = matrix?.tx ?? 0;
    let ty = matrix?.ty ?? 0;
    if (matrixB !== 0 || matrixC !== 0 || matrixD !== 1 || (matrixA !== 1 && matrixA !== -1)) return false;
    let width = Math.max(0, Math.round(clipRect.width));
    let height = Math.max(0, Math.round(clipRect.height));
    if (width <= 0 || height <= 0) return false;
    let sourceX = clipRect.x - tx;
    let sourceY = clipRect.y - ty;
    if (matrixA === -1) {
      sourceX = tx - clipRect.x - clipRect.width;
    }
    let surfaceWidth = Math.max(0, Math.round(surface.width));
    let surfaceHeight = Math.max(0, Math.round(surface.height));
    if (sourceX >= 0 && sourceY >= 0 && sourceX + width <= surfaceWidth && sourceY + height <= surfaceHeight) {
      this._context.save();
      this._context.imageSmoothingEnabled = smoothing;
      this._context.beginPath();
      this._context.rect(clipRect.x, clipRect.y, clipRect.width, clipRect.height);
      this._context.clip();
      this._context.globalAlpha = alpha;
      this._context.globalCompositeOperation = compositeOperation;
      if (matrixA === -1) {
        this._context.setTransform(-1, 0, 0, 1, 0, 0);
        this._context.drawImage(
          surface,
          sourceX,
          sourceY,
          width,
          height,
          -clipRect.x - width,
          clipRect.y,
          width,
          height,
        );
      } else {
        this._context.setTransform(1, 0, 0, 1, 0, 0);
        this._context.drawImage(surface, sourceX, sourceY, width, height, clipRect.x, clipRect.y, width, height);
      }
      this._context.restore();
      this.markCanvasDirty(clipRect.x, clipRect.y, clipRect.width, clipRect.height);
      return true;
    }
    let croppedSurface = this.cropSurface(surface, sourceX, sourceY, width, height);
    return croppedSurface == null
      ? false
      : (this._context.save(),
        (this._context.imageSmoothingEnabled = smoothing),
        this._context.beginPath(),
        this._context.rect(clipRect.x, clipRect.y, clipRect.width, clipRect.height),
        this._context.clip(),
        (this._context.globalAlpha = alpha),
        (this._context.globalCompositeOperation = compositeOperation),
        matrixA === -1
          ? (this._context.setTransform(-1, 0, 0, 1, 0, 0),
            this._context.drawImage(croppedSurface, -clipRect.x - width, clipRect.y, width, height))
          : (this._context.setTransform(1, 0, 0, 1, 0, 0),
            this._context.drawImage(croppedSurface, clipRect.x, clipRect.y, width, height)),
        this._context.restore(),
        this.markCanvasDirty(clipRect.x, clipRect.y, clipRect.width, clipRect.height),
        true);
  }
  resolveSpecialBlendStrategy(blendMode, alpha = 1) {
    switch ((blendMode ?? BlendMode.NORMAL).toLowerCase()) {
      case BlendMode.INVERT:
        return alpha === 1
          ? { type: "native-derived", blendMode: BlendMode.INVERT }
          : { type: "cpu-fallback", blendMode: BlendMode.INVERT };
      case BlendMode.SUBTRACT:
        return { type: "cpu-fallback", blendMode: BlendMode.SUBTRACT };
      default:
        return { type: "none" };
    }
  }
  toCanvasCompositeOperation(blendMode) {
    switch ((blendMode ?? BlendMode.NORMAL).toLowerCase()) {
      case BlendMode.ADD:
        return "lighter";
      case BlendMode.DARKEN:
        return "darken";
      case BlendMode.LIGHTEN:
        return "lighten";
      case BlendMode.DIFFERENCE:
        return "difference";
      case BlendMode.HARDLIGHT:
        return "hard-light";
      case BlendMode.MULTIPLY:
        return "multiply";
      case BlendMode.OVERLAY:
        return "overlay";
      case BlendMode.SCREEN:
        return "screen";
      default:
        return "source-over";
    }
  }
  getChannelShift(channel) {
    switch (channel) {
      case BitmapDataChannel.RED:
        return 0;
      case BitmapDataChannel.GREEN:
        return 8;
      case BitmapDataChannel.BLUE:
        return 16;
      case BitmapDataChannel.ALPHA:
        return 24;
      default:
        return null;
    }
  }
  colorTransform(rect, colorTransform) {
    if (this.isIdentityColorTransform(colorTransform)) return;
    let left = Math.max(0, Math.floor(rect.x));
    let top = Math.max(0, Math.floor(rect.y));
    let right = Math.min(this.width, Math.ceil(rect.right));
    let bottom = Math.min(this.height, Math.ceil(rect.bottom));
    if (!(left >= right || top >= bottom)) {
      this.syncPixelsFromCanvas();
      for (let i = top; i < bottom; i++) {
        let rowStart = i * this.width;
        for (let j = left; j < right; j++) {
          let index = rowStart + j;
          let pixel = this._pixels[index] ?? 0;
          let alpha = (pixel >>> 24) & 255;
          let blue = (pixel >>> 16) & 255;
          let green = (pixel >>> 8) & 255;
          let red = pixel & 255;
          let newRed = clampColorChannel(red * colorTransform.redMultiplier + colorTransform.redOffset);
          let newGreen = clampColorChannel(green * colorTransform.greenMultiplier + colorTransform.greenOffset);
          let newBlue = clampColorChannel(blue * colorTransform.blueMultiplier + colorTransform.blueOffset);
          let newAlpha = this.transparent
            ? clampColorChannel(alpha * colorTransform.alphaMultiplier + colorTransform.alphaOffset)
            : 255;
          this._pixels[index] = ((newAlpha << 24) | (newBlue << 16) | (newGreen << 8) | newRed) >>> 0;
        }
      }
      this.markPixelsDirty(left, top, right - left, bottom - top);
    }
  }
  applyFilter(sourceBitmapData, sourceRect, destPoint, filter) {
    if (filter instanceof FlashColorMatrixFilter) {
      this.applyColorMatrixFilter(sourceBitmapData, sourceRect, destPoint, filter);
      return;
    }
    if (filter instanceof BlurFilter && (filter.quality === 0 || (filter.blurX <= 1 && filter.blurY <= 1))) {
      this.copyPixels(sourceBitmapData, sourceRect, destPoint);
      return;
    }
    if (
      filter instanceof BlurFilter &&
      (sourceRect.x !== 0 ||
        sourceRect.y !== 0 ||
        sourceRect.width !== sourceBitmapData.width ||
        sourceRect.height !== sourceBitmapData.height ||
        destPoint.x !== 0 ||
        destPoint.y !== 0 ||
        this.width !== sourceBitmapData.width ||
        this.height !== sourceBitmapData.height ||
        sourceBitmapData.transparent !== this.transparent)
    )
      throw new Error(
        "BitmapData active BlurFilter only supports full bitmaps of matching size and transparency at the origin",
      );
    this.flushPixelsToCanvas();
    sourceBitmapData.flushPixelsToCanvas();
    if (this._context == null) {
      if (filter instanceof BlurFilter) throw new Error("BitmapData BlurFilter requires a native canvas and renderer");
      return;
    }
    let syncedSurfaceCanvas = sourceBitmapData.getSyncedSurfaceCanvas();
    let width = Math.max(0, sourceRect.width | 0);
    let height = Math.max(0, sourceRect.height | 0);
    if (syncedSurfaceCanvas == null || width <= 0 || height <= 0) return;
    let croppedSurface = this.cropSurface(
      syncedSurfaceCanvas,
      Math.max(0, sourceRect.x | 0),
      Math.max(0, sourceRect.y | 0),
      width,
      height,
    );
    if (croppedSurface == null) return;
    let filteredSurface =
      filter instanceof BlurFilter
        ? blurCanvas(croppedSurface, filter)
        : (this.applyGlowFilterToSurface(croppedSurface, filter) ?? croppedSurface);
    if (filteredSurface == null) throw new Error("BitmapData BlurFilter requires an initialized native renderer");
    this._context.save();
    this._context.beginPath();
    this._context.rect(destPoint.x, destPoint.y, width, height);
    this._context.clip();
    this._context.globalCompositeOperation = "copy";
    if (!this.transparent) {
      this._context.fillStyle = "#000";
      this._context.fillRect(destPoint.x, destPoint.y, width, height);
      this._context.globalCompositeOperation = "source-over";
    }
    this._context.drawImage(filteredSurface, destPoint.x, destPoint.y, width, height);
    this._context.restore();
    this.markCanvasDirty(destPoint.x, destPoint.y, width, height);
  }
  getSyncedSurfaceCanvas() {
    this.flushPixelsToCanvas();
    return this._surfaceCanvas;
  }
  resolveDrawSource(source, nativeColorTransform, matrix) {
    if (source instanceof BitmapData) {
      let syncedSurfaceCanvas = source.getSyncedSurfaceCanvas();
      return syncedSurfaceCanvas != null
        ? { surface: syncedSurfaceCanvas, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null }
        : null;
    }
    if (source instanceof Bitmap) {
      let syncedSurfaceCanvas = source.bitmapData?.getSyncedSurfaceCanvas() ?? null;
      return syncedSurfaceCanvas != null
        ? { surface: syncedSurfaceCanvas, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null }
        : null;
    }
    if (source instanceof TextField) {
      let textSurface = this.renderTextFieldSurface(source, nativeColorTransform);
      return textSurface != null
        ? { surface: textSurface, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null }
        : null;
    }
    return source instanceof DisplayObject ? this.extractDisplayObjectSurface(source, matrix) : null;
  }
  extractDisplayObjectSurface(displayObject, matrix) {
    let extract = getApplicationRenderer()?.extract ?? null;
    let pixiContainer = displayObject.getPixiContainer();
    if (extract == null || pixiContainer == null) return null;
    let visible = pixiContainer.visible;
    let alpha = pixiContainer.alpha;
    let renderable = pixiContainer.renderable;
    if (visible === false) {
      pixiContainer.visible = true;
    }
    if (renderable === false) {
      pixiContainer.renderable = true;
    }
    pixiContainer.alpha = 1;
    try {
      let localBounds = pixiContainer.getLocalBounds?.() ?? null;
      let boundsX = Number.isFinite(localBounds?.x) ? (localBounds?.x ?? 0) : 0;
      let boundsY = Number.isFinite(localBounds?.y) ? (localBounds?.y ?? 0) : 0;
      let boundsWidth = Math.max(
        1,
        Math.ceil(Number.isFinite(localBounds?.width) ? (localBounds?.width ?? 1) : Math.max(1, displayObject.width)),
      );
      let boundsHeight = Math.max(
        1,
        Math.ceil(
          Number.isFinite(localBounds?.height) ? (localBounds?.height ?? 1) : Math.max(1, displayObject.height),
        ),
      );
      if (extract.texture != null) {
        let clipFrame;
        if (
          matrix?.a === 1 &&
          matrix.d === 1 &&
          matrix.b === 0 &&
          matrix.c === 0 &&
          Number.isInteger(boundsX + matrix.tx) &&
          Number.isInteger(boundsY + matrix.ty) &&
          localBounds != null &&
          (boundsWidth > this.width || boundsHeight > this.height) &&
          ((clipFrame = new Rectangle(-matrix.tx, -matrix.ty, this.width, this.height)),
          clipFrame.fit(
            new Rectangle(
              boundsX,
              boundsY,
              Math.max(1, Math.floor(localBounds.width)),
              Math.max(1, Math.floor(localBounds.height)),
            ),
          ),
          clipFrame.width <= 0 || clipFrame.height <= 0)
        )
          return null;
        let texture = extract.texture({
          target: pixiContainer,
          frame: clipFrame,
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        });
        try {
          let textureCanvas = extractTextureCanvas(texture);
          return textureCanvas == null
            ? null
            : {
                surface: textureCanvas,
                surfaceOffsetX: clipFrame?.x ?? boundsX,
                surfaceOffsetY: clipFrame?.y ?? boundsY,
                temporaryBitmapData: null,
              };
        } finally {
          texture.destroy(true);
        }
      }
      let pixels = extract.pixels?.(pixiContainer) ?? null;
      if (pixels != null && pixels.length >= boundsWidth * boundsHeight * 4) {
        let pixelBitmapData = BitmapData.fromRgbaBytes(boundsWidth, boundsHeight, pixels);
        let syncedSurfaceCanvas = pixelBitmapData.getSyncedSurfaceCanvas();
        if (syncedSurfaceCanvas != null)
          return {
            surface: syncedSurfaceCanvas,
            surfaceOffsetX: boundsX,
            surfaceOffsetY: boundsY,
            temporaryBitmapData: pixelBitmapData,
          };
        pixelBitmapData.dispose();
      }
      try {
        let extractedCanvas =
          extract.canvas?.({ target: pixiContainer, resolution: 1, antialias: false, clearColor: "#00000000" }) ?? null;
        if (extractedCanvas != null)
          return {
            surface: extractedCanvas,
            surfaceOffsetX: boundsX,
            surfaceOffsetY: boundsY,
            temporaryBitmapData: null,
          };
      } catch {
        return null;
      }
      return null;
    } finally {
      pixiContainer.alpha = alpha;
      pixiContainer.visible = visible;
      pixiContainer.renderable = renderable;
    }
  }
  renderTextFieldSurface(textField, colorTransform = null) {
    return textField.renderToCanvas(colorTransform);
  }
  static applyColorTransformToSurface(width, height) {
    let key = width * height <= BitmapData.MAX_POOLED_SURFACE_AREA ? `${width}x${height}` : null;
    if (key != null) {
      let entry = BitmapData._surfacePool.get(key);
      if (entry != null) {
        BitmapData._surfacePool.delete(key);
        return entry;
      }
    }
    let canvasSurface = createCanvasSurface(width, height);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    return canvasSurface != null && canvasContext2d != null
      ? { surface: canvasSurface, context: canvasContext2d, key, needsContextReset: false }
      : null;
  }
  static releaseSurfaceEntry(entry) {
    let { surface, key } = entry;
    let surfacePool = BitmapData._surfacePool;
    if (!(key == null || surfacePool.has(key))) {
      if (entry.needsContextReset) {
        let width = surface.width;
        surface.width = width;
        entry.needsContextReset = false;
      }
      if (surfacePool.size >= BitmapData.MAX_POOLED_SURFACE_COUNT) {
        let oldest = surfacePool.keys().next();
        if (!oldest.done) {
          surfacePool.delete(oldest.value);
        }
      }
      surfacePool.set(key, entry);
    }
  }
  createTransformedSurfaceEntry(surface, colorTransform) {
    if (this.isAlphaOnlyColorTransform(colorTransform)) return null;
    let width = Math.max(1, Math.ceil(surface.width || 1));
    let height = Math.max(1, Math.ceil(surface.height || 1));
    let entry = BitmapData.applyColorTransformToSurface(width, height);
    if (entry == null) return null;
    let { context } = entry;
    context.clearRect(0, 0, width, height);
    context.drawImage(surface, 0, 0);
    if (this.isSolidTintColorTransform(colorTransform)) {
      context.globalCompositeOperation = "source-in";
      context.fillStyle = toCssRgba(colorTransform.color, colorTransform.alphaMultiplier);
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "source-over";
      entry.needsContextReset = true;
      return entry;
    }
    let imageData = context.getImageData(0, 0, width, height);
    let data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = clampColorChannel((data[i] ?? 0) * colorTransform.redMultiplier + colorTransform.redOffset);
      data[i + 1] = clampColorChannel((data[i + 1] ?? 0) * colorTransform.greenMultiplier + colorTransform.greenOffset);
      data[i + 2] = clampColorChannel((data[i + 2] ?? 0) * colorTransform.blueMultiplier + colorTransform.blueOffset);
      data[i + 3] = clampColorChannel((data[i + 3] ?? 0) * colorTransform.alphaMultiplier + colorTransform.alphaOffset);
    }
    context.putImageData(imageData, 0, 0);
    return entry;
  }
  createTintedSurface(surface, color, alpha = 1) {
    let width = Math.max(1, Math.ceil(surface.width || 1));
    let height = Math.max(1, Math.ceil(surface.height || 1));
    let canvasSurface = createCanvasSurface(width, height);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    return canvasSurface == null || canvasContext2d == null
      ? null
      : (canvasContext2d.clearRect(0, 0, width, height),
        canvasContext2d.drawImage(surface, 0, 0),
        (canvasContext2d.globalCompositeOperation = "source-in"),
        (canvasContext2d.fillStyle = toCssRgba(color, alpha)),
        canvasContext2d.fillRect(0, 0, width, height),
        (canvasContext2d.globalCompositeOperation = "source-over"),
        canvasSurface);
  }
  cropSurface(surface, x, y, width, height) {
    let cropWidth = Math.max(1, Math.ceil(width));
    let cropHeight = Math.max(1, Math.ceil(height));
    let canvasSurface = createCanvasSurface(cropWidth, cropHeight);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    canvasContext2d.clearRect(0, 0, cropWidth, cropHeight);
    let sourceX = Math.max(0, Math.floor(x));
    let sourceY = Math.max(0, Math.floor(y));
    let destX = Math.max(0, -Math.floor(x));
    let destY = Math.max(0, -Math.floor(y));
    let copyWidth = Math.max(0, Math.min(surface.width - sourceX, cropWidth - destX));
    let copyHeight = Math.max(0, Math.min(surface.height - sourceY, cropHeight - destY));
    if (copyWidth > 0 && copyHeight > 0) {
      canvasContext2d.drawImage(surface, sourceX, sourceY, copyWidth, copyHeight, destX, destY, copyWidth, copyHeight);
    }
    return canvasSurface;
  }
  compositeSurface(surface, x, y, width, height, compositeOperation) {
    return this._context == null || width <= 0 || height <= 0
      ? false
      : (this._context.save(),
        this._context.beginPath(),
        this._context.rect(x, y, width, height),
        this._context.clip(),
        (this._context.globalCompositeOperation = compositeOperation),
        this._context.drawImage(surface, x, y, width, height),
        this._context.restore(),
        this.markCanvasDirty(x, y, width, height),
        true);
  }
  applyGlowFilterToSurface(surface, filter) {
    let width = Math.max(1, Math.ceil(surface.width || 1));
    let height = Math.max(1, Math.ceil(surface.height || 1));
    let canvasSurface = createCanvasSurface(width, height);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    let blurredSurface = blurCanvas(surface, new BlurFilter(filter.blurX, filter.blurY, filter.quality));
    let canvasContext2d2 = getCanvasContext2d(surface);
    let blurredContext = blurredSurface == null ? null : getCanvasContext2d(blurredSurface);
    if (canvasContext2d2 == null || blurredContext == null)
      throw new Error("BitmapData GlowFilter requires a native renderer");
    let data = canvasContext2d2.getImageData(0, 0, width, height).data;
    let blurredData = blurredContext.getImageData(0, 0, width, height).data;
    let imageData = canvasContext2d.createImageData(width, height);
    let red = (filter.color >>> 16) & 255;
    let green = (filter.color >>> 8) & 255;
    let blue = filter.color & 255;
    let strength = Math.max(0, Math.min(255, filter.strength));
    let alpha = Math.max(0, Math.min(1, filter.alpha));
    for (let i = 0; i < data.length; i += 4) {
      let sourceAlpha = data[i + 3] / 255;
      let blurAlpha = blurredData[i + 3] / 255;
      let glowAlpha = alpha * Math.max(0, Math.min(1, (filter.inner ? 1 - blurAlpha : blurAlpha) * strength));
      let glowCoverage = glowAlpha * (filter.inner ? sourceAlpha : 1 - sourceAlpha);
      let sourceCoverage = filter.knockout ? 0 : sourceAlpha * (filter.inner ? 1 - glowAlpha : 1);
      let totalAlpha = glowCoverage + sourceCoverage;
      if (totalAlpha > 0) {
        imageData.data[i] = (red * glowCoverage + data[i] * sourceCoverage) / totalAlpha;
        imageData.data[i + 1] = (green * glowCoverage + data[i + 1] * sourceCoverage) / totalAlpha;
        imageData.data[i + 2] = (blue * glowCoverage + data[i + 2] * sourceCoverage) / totalAlpha;
        imageData.data[i + 3] = totalAlpha * 255;
      }
    }
    canvasContext2d.putImageData(imageData, 0, 0);
    return canvasSurface;
  }
  isIdentityColorTransform(colorTransform) {
    return (
      colorTransform.redMultiplier === 1 &&
      colorTransform.greenMultiplier === 1 &&
      colorTransform.blueMultiplier === 1 &&
      colorTransform.alphaMultiplier === 1 &&
      colorTransform.redOffset === 0 &&
      colorTransform.greenOffset === 0 &&
      colorTransform.blueOffset === 0 &&
      colorTransform.alphaOffset === 0
    );
  }
  isAlphaOnlyColorTransform(colorTransform) {
    return (
      colorTransform.redMultiplier === 1 &&
      colorTransform.greenMultiplier === 1 &&
      colorTransform.blueMultiplier === 1 &&
      colorTransform.redOffset === 0 &&
      colorTransform.greenOffset === 0 &&
      colorTransform.blueOffset === 0 &&
      colorTransform.alphaOffset === 0
    );
  }
  isSolidTintColorTransform(colorTransform) {
    return (
      colorTransform.redMultiplier === 0 &&
      colorTransform.greenMultiplier === 0 &&
      colorTransform.blueMultiplier === 0 &&
      colorTransform.alphaOffset === 0
    );
  }
  flushPixelsToCanvas() {
    if (!this._pixelsDirty || this._context == null || this._surfaceCanvas == null) return;
    let surfaceImageData = this.getSurfaceImageData();
    if (surfaceImageData == null) throw new Error("BitmapData surface image data is unavailable.");
    let pixelDirtyLeft = this._pixelDirtyLeft;
    let pixelDirtyTop = this._pixelDirtyTop;
    let width = this._pixelDirtyRight - pixelDirtyLeft;
    let height = this._pixelDirtyBottom - pixelDirtyTop;
    if (width <= 0 || height <= 0) {
      this.clearPixelDirtyBounds();
      this._pixelsDirty = false;
      return;
    }
    this._context.putImageData(surfaceImageData, 0, 0, pixelDirtyLeft, pixelDirtyTop, width, height);
    this._pixelsDirty = false;
    this._canvasDirty = false;
    this._textureDirty = true;
    this.clearPixelDirtyBounds();
    this.clearCanvasDirtyBounds();
  }
  readCanvasIntoPixels() {
    if (this._context == null || !this._canvasDirty) return;
    let canvasDirtyLeft = this._canvasDirtyLeft;
    let canvasDirtyTop = this._canvasDirtyTop;
    let width = this._canvasDirtyRight - canvasDirtyLeft;
    let height = this._canvasDirtyBottom - canvasDirtyTop;
    if (width <= 0 || height <= 0) {
      this.clearCanvasDirtyBounds();
      this._canvasDirty = false;
      return;
    }
    let imageData = this._context.getImageData(canvasDirtyLeft, canvasDirtyTop, width, height);
    let uint32Array = new Uint32Array(imageData.data.buffer);
    if (canvasDirtyLeft === 0 && canvasDirtyTop === 0 && width === this.width && height === this.height) {
      if (this._pixels === BitmapData.EMPTY_PIXELS) {
        this._pixels = uint32Array;
      } else {
        this._pixels.set(uint32Array);
      }
    } else {
      this.ensurePixelsAllocated();
      for (let i = 0; i < height; i++) {
        let sourceOffset = i * width;
        let destOffset = (canvasDirtyTop + i) * this.width + canvasDirtyLeft;
        this._pixels.set(uint32Array.subarray(sourceOffset, sourceOffset + width), destOffset);
      }
    }
    this._canvasDirty = false;
    this.clearCanvasDirtyBounds();
  }
  updateTextureSource() {
    if (!(!this._textureDirty || this._surfaceTexture === Texture.EMPTY)) {
      this._surfaceTexture.source.update();
      this._textureDirty = false;
    }
  }
  syncPixelsFromCanvas() {
    if (this._canvasDirty) {
      this.readCanvasIntoPixels();
    } else {
      this.ensurePixelsAllocated();
    }
  }
  ensurePixelsAllocated() {
    if (this._pixels === BitmapData.EMPTY_PIXELS && !this._isDisposed) {
      this._pixels = new Uint32Array(this.width * this.height);
      if (this._fillPixel !== 0) {
        this._pixels.fill(this._fillPixel);
      }
    }
  }
  getSurfaceImageData() {
    return this._context == null
      ? null
      : this._surfaceImageData != null
        ? this._surfaceImageData
        : ((this._surfaceImageData = new ImageData(
            new Uint8ClampedArray(this._pixels.buffer, this._pixels.byteOffset, this._pixels.byteLength),
            this.width,
            this.height,
          )),
          this._surfaceImageData);
  }
  applyColorMatrixFilter(sourceBitmapData, sourceRect, destPoint, filter) {
    this.syncPixelsFromCanvas();
    sourceBitmapData.syncPixelsFromCanvas();
    let sourceX = Math.max(0, sourceRect.x | 0);
    let sourceY = Math.max(0, sourceRect.y | 0);
    let destX = destPoint.x | 0;
    let destY = destPoint.y | 0;
    let width = Math.max(0, sourceRect.width | 0);
    let height = Math.max(0, sourceRect.height | 0);
    if (width <= 0 || height <= 0) return;
    if (destX < 0) {
      let overflowX = -destX;
      sourceX += overflowX;
      width -= overflowX;
      destX = 0;
    }
    if (destY < 0) {
      let overflowY = -destY;
      sourceY += overflowY;
      height -= overflowY;
      destY = 0;
    }
    width = Math.min(width, sourceBitmapData.width - sourceX, this.width - destX);
    height = Math.min(height, sourceBitmapData.height - sourceY, this.height - destY);
    if (width <= 0 || height <= 0) return;
    let matrix = filter.matrix;
    for (let i = 0; i < height; i++) {
      let sourceRow = (sourceY + i) * sourceBitmapData.width;
      let destRow = (destY + i) * this.width;
      for (let j = 0; j < width; j++) {
        let sourcePixel = sourceBitmapData._pixels[sourceRow + sourceX + j] ?? 0;
        let alpha = (sourcePixel >>> 24) & 255;
        let blue = (sourcePixel >>> 16) & 255;
        let green = (sourcePixel >>> 8) & 255;
        let red = sourcePixel & 255;
        let newRed = clampColorChannel(
          red * matrix[0] + green * matrix[1] + blue * matrix[2] + alpha * matrix[3] + matrix[4],
        );
        let newGreen = clampColorChannel(
          red * matrix[5] + green * matrix[6] + blue * matrix[7] + alpha * matrix[8] + matrix[9],
        );
        let newBlue = clampColorChannel(
          red * matrix[10] + green * matrix[11] + blue * matrix[12] + alpha * matrix[13] + matrix[14],
        );
        let newAlpha = this.transparent
          ? clampColorChannel(
              red * matrix[15] + green * matrix[16] + blue * matrix[17] + alpha * matrix[18] + matrix[19],
            )
          : 255;
        this._pixels[destRow + destX + j] = ((newAlpha << 24) | (newBlue << 16) | (newGreen << 8) | newRed) >>> 0;
      }
    }
    this.markPixelsDirty(destX, destY, width, height);
  }
  blendPixelOver(sourcePixel, destPixel) {
    let sourceAlpha = (sourcePixel >>> 24) & 255;
    if (sourceAlpha <= 0) return this.transparent ? destPixel : ((destPixel & 16777215) | 4278190080) >>> 0;
    if (sourceAlpha >= 255 && this.transparent) return sourcePixel;
    let destAlpha = this.transparent ? (destPixel >>> 24) & 255 : 255;
    let sourceOpacity = sourceAlpha / 255;
    let destOpacity = destAlpha / 255;
    let resultOpacity = sourceOpacity + destOpacity * (1 - sourceOpacity);
    if (resultOpacity <= 0) return 0;
    let sourceRed = sourcePixel & 255;
    let sourceGreen = (sourcePixel >>> 8) & 255;
    let sourceBlue = (sourcePixel >>> 16) & 255;
    let destRed = destPixel & 255;
    let destGreen = (destPixel >>> 8) & 255;
    let destBlue = (destPixel >>> 16) & 255;
    let resultRed = clampColorChannel(
      (sourceRed * sourceOpacity + destRed * destOpacity * (1 - sourceOpacity)) / resultOpacity,
    );
    let resultGreen = clampColorChannel(
      (sourceGreen * sourceOpacity + destGreen * destOpacity * (1 - sourceOpacity)) / resultOpacity,
    );
    let resultBlue = clampColorChannel(
      (sourceBlue * sourceOpacity + destBlue * destOpacity * (1 - sourceOpacity)) / resultOpacity,
    );
    return (
      (((this.transparent ? clampColorChannel(resultOpacity * 255) : 255) << 24) |
        (resultBlue << 16) |
        (resultGreen << 8) |
        resultRed) >>>
      0
    );
  }
  writeNativePixels(pixels) {
    let pixelCount = this.width * this.height;
    if (pixels.length < pixelCount)
      throw new Error("BitmapData native pixel source is smaller than the destination surface.");
    this.syncPixelsFromCanvas();
    this._pixels.set(pixels.subarray(0, pixelCount));
    this.markAllPixelsDirty();
  }
  writeRgbaBytes(bytes) {
    let pixelCount = this.width * this.height;
    let byteCount = pixelCount * 4;
    if (byteCount <= 0) return;
    this.syncPixelsFromCanvas();
    let alignedBytes = this.asAlignedByteView(bytes, byteCount);
    if (alignedBytes != null) {
      this._pixels.set(new Uint32Array(alignedBytes.buffer, alignedBytes.byteOffset, pixelCount));
      this.markAllPixelsDirty();
      return;
    }
    let source = bytes;
    let offset = 0;
    for (let i = 0; i < pixelCount; i++) {
      let red = Number(source[offset] ?? 0) & 255;
      let green = Number(source[offset + 1] ?? 0) & 255;
      let blue = Number(source[offset + 2] ?? 0) & 255;
      let alpha = Number(source[offset + 3] ?? 0) & 255;
      this._pixels[i] = ((alpha << 24) | (blue << 16) | (green << 8) | red) >>> 0;
      offset += 4;
    }
    this.markAllPixelsDirty();
  }
  asAlignedByteView(view, byteCount) {
    return view instanceof Uint8Array
      ? view.byteLength >= byteCount && view.byteOffset % 4 === 0
        ? view.subarray(0, byteCount)
        : null
      : view instanceof Uint8ClampedArray || view instanceof Int8Array
        ? view.byteLength >= byteCount && view.byteOffset % 4 === 0
          ? new Uint8Array(view.buffer, view.byteOffset, byteCount)
          : null
        : ArrayBuffer.isView(view) && view.byteLength >= byteCount && view.byteOffset % 4 === 0
          ? new Uint8Array(view.buffer, view.byteOffset, byteCount)
          : null;
  }
  markPixelsDirty(x, y, width, height) {
    let [left, top, right, bottom] = this.clampDirtyBounds(x, y, width, height);
    if (!(left >= right || top >= bottom)) {
      this._pixelsDirty = true;
      this._canvasDirty = false;
      this._textureDirty = false;
      this.growPixelDirtyBounds(left, top, right, bottom);
      this.clearCanvasDirtyBounds();
    }
  }
  markPixelDirtyAt(pixelDirtyLeft, pixelDirtyTop) {
    this._pixelsDirty = true;
    this._canvasDirty = false;
    this._textureDirty = false;
    if (this._pixelDirtyRight <= this._pixelDirtyLeft || this._pixelDirtyBottom <= this._pixelDirtyTop) {
      this._pixelDirtyLeft = pixelDirtyLeft;
      this._pixelDirtyTop = pixelDirtyTop;
      this._pixelDirtyRight = pixelDirtyLeft + 1;
      this._pixelDirtyBottom = pixelDirtyTop + 1;
    } else {
      this._pixelDirtyLeft = Math.min(this._pixelDirtyLeft, pixelDirtyLeft);
      this._pixelDirtyTop = Math.min(this._pixelDirtyTop, pixelDirtyTop);
      this._pixelDirtyRight = Math.max(this._pixelDirtyRight, pixelDirtyLeft + 1);
      this._pixelDirtyBottom = Math.max(this._pixelDirtyBottom, pixelDirtyTop + 1);
    }
    this.clearCanvasDirtyBounds();
  }
  markCanvasDirty(x, y, width, height) {
    let [left, top, right, bottom] = this.clampDirtyBounds(x, y, width, height);
    if (!(left >= right || top >= bottom)) {
      this._canvasDirty = true;
      this._pixelsDirty = false;
      this._textureDirty = true;
      this.growCanvasDirtyBounds(left, top, right, bottom);
      if (
        this._canvasDirtyLeft === 0 &&
        this._canvasDirtyTop === 0 &&
        this._canvasDirtyRight === this.width &&
        this._canvasDirtyBottom === this.height
      ) {
        this._pixels = BitmapData.EMPTY_PIXELS;
        this._surfaceImageData = null;
      }
      this.clearPixelDirtyBounds();
    }
  }
  clampDirtyBounds(x, y, width, height) {
    let left = Math.max(0, Math.floor(x));
    let top = Math.max(0, Math.floor(y));
    let right = Math.min(this.width, Math.ceil(x + width));
    let bottom = Math.min(this.height, Math.ceil(y + height));
    return [left, top, right, bottom];
  }
  growPixelDirtyBounds(pixelDirtyLeft, pixelDirtyTop, pixelDirtyRight, pixelDirtyBottom) {
    if (this._pixelDirtyRight <= this._pixelDirtyLeft || this._pixelDirtyBottom <= this._pixelDirtyTop) {
      this._pixelDirtyLeft = pixelDirtyLeft;
      this._pixelDirtyTop = pixelDirtyTop;
      this._pixelDirtyRight = pixelDirtyRight;
      this._pixelDirtyBottom = pixelDirtyBottom;
      return;
    }
    this._pixelDirtyLeft = Math.min(this._pixelDirtyLeft, pixelDirtyLeft);
    this._pixelDirtyTop = Math.min(this._pixelDirtyTop, pixelDirtyTop);
    this._pixelDirtyRight = Math.max(this._pixelDirtyRight, pixelDirtyRight);
    this._pixelDirtyBottom = Math.max(this._pixelDirtyBottom, pixelDirtyBottom);
  }
  growCanvasDirtyBounds(canvasDirtyLeft, canvasDirtyTop, canvasDirtyRight, canvasDirtyBottom) {
    if (this._canvasDirtyRight <= this._canvasDirtyLeft || this._canvasDirtyBottom <= this._canvasDirtyTop) {
      this._canvasDirtyLeft = canvasDirtyLeft;
      this._canvasDirtyTop = canvasDirtyTop;
      this._canvasDirtyRight = canvasDirtyRight;
      this._canvasDirtyBottom = canvasDirtyBottom;
      return;
    }
    this._canvasDirtyLeft = Math.min(this._canvasDirtyLeft, canvasDirtyLeft);
    this._canvasDirtyTop = Math.min(this._canvasDirtyTop, canvasDirtyTop);
    this._canvasDirtyRight = Math.max(this._canvasDirtyRight, canvasDirtyRight);
    this._canvasDirtyBottom = Math.max(this._canvasDirtyBottom, canvasDirtyBottom);
  }
  markAllPixelsDirty() {
    this._pixelsDirty = true;
    this._canvasDirty = false;
    this._textureDirty = false;
    this._pixelDirtyLeft = 0;
    this._pixelDirtyTop = 0;
    this._pixelDirtyRight = this.width;
    this._pixelDirtyBottom = this.height;
    this.clearCanvasDirtyBounds();
  }
  clearPixelDirtyBounds() {
    this._pixelDirtyLeft = 0;
    this._pixelDirtyTop = 0;
    this._pixelDirtyRight = 0;
    this._pixelDirtyBottom = 0;
  }
  clearCanvasDirtyBounds() {
    this._canvasDirtyLeft = 0;
    this._canvasDirtyTop = 0;
    this._canvasDirtyRight = 0;
    this._canvasDirtyBottom = 0;
  }
  argbToNativePixel(argb) {
    let alpha = this.transparent ? argb & 4278190080 : 4278190080;
    let red = (argb >>> 16) & 255;
    let green = argb & 65280;
    let blue = (argb & 255) << 16;
    return (alpha | blue | green | red) >>> 0;
  }
  nativePixelToArgb(nativePixel) {
    let alpha = this.transparent ? nativePixel & 4278190080 : 4278190080;
    let red = (nativePixel & 255) << 16;
    let green = nativePixel & 65280;
    let blue = (nativePixel >>> 16) & 255;
    return (alpha | red | green | blue) >>> 0;
  }
  getCanvasFillStyle(argb) {
    let alpha = this.transparent ? ((argb >>> 24) & 255) / 255 : 1;
    let red = (argb >>> 16) & 255;
    let green = (argb >>> 8) & 255;
    let blue = argb & 255;
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }
};
