var canvasUtils;
var initCanvasUtils = __esm(() => {
  "use strict";

  initColor();
  initDOMAdapter();
  initGroupD8();
  initCanUseNewCanvasBlendModes();
  canvasUtils = {
    canvas: null,
    convertTintToImage: false,
    cacheStepsPerColorChannel: 8,
    _canUseMultiply: void 0,
    get canUseMultiply() {
      return this._canUseMultiply ?? (this._canUseMultiply = canUseNewCanvasBlendModes());
    },
    set canUseMultiply(canUseMultiply) {
      this._canUseMultiply = canUseMultiply;
    },
    _tintMethod: null,
    get tintMethod() {
      return (
        this._tintMethod ?? (this._tintMethod = this.canUseMultiply ? this.tintWithMultiply : this.tintWithPerPixel)
      );
    },
    set tintMethod(tintMethod) {
      this._tintMethod = tintMethod;
    },
    _canvasSourceCache: new WeakMap(),
    _unpremultipliedCache: new WeakMap(),
    getCanvasSource: __name((texture) => {
      let source = texture.source;
      let resource = source?.resource;
      if (!resource) return null;
      let isPremultiplied = source.alphaMode === "premultiplied-alpha";
      let resourceWidth = source.resourceWidth ?? source.pixelWidth;
      let resourceHeight = source.resourceHeight ?? source.pixelHeight;
      let hasResourceSizeMismatch = resourceWidth !== source.pixelWidth || resourceHeight !== source.pixelHeight;
      if (isPremultiplied) {
        if (
          (resource instanceof HTMLCanvasElement ||
            (typeof OffscreenCanvas < "u" && resource instanceof OffscreenCanvas)) &&
          !hasResourceSizeMismatch
        )
          return resource;
        let cachedUnpremultiplied = canvasUtils._unpremultipliedCache.get(source);
        if (cachedUnpremultiplied?.resourceId === source._resourceId) return cachedUnpremultiplied.canvas;
      }
      if (
        resource instanceof Uint8Array ||
        resource instanceof Uint8ClampedArray ||
        resource instanceof Int8Array ||
        resource instanceof Uint16Array ||
        resource instanceof Int16Array ||
        resource instanceof Uint32Array ||
        resource instanceof Int32Array ||
        resource instanceof Float32Array ||
        resource instanceof ArrayBuffer
      ) {
        let cachedSource = canvasUtils._canvasSourceCache.get(source);
        if (cachedSource?.resourceId === source._resourceId) return cachedSource.canvas;
        let canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
        let context = canvas.getContext("2d");
        let imageData = context.createImageData(source.pixelWidth, source.pixelHeight);
        let data = imageData.data;
        let sourceBytes =
          resource instanceof ArrayBuffer
            ? new Uint8Array(resource)
            : new Uint8Array(resource.buffer, resource.byteOffset, resource.byteLength);
        if (source.format === "bgra8unorm")
          for (let byteIndex = 0; byteIndex < data.length && byteIndex + 3 < sourceBytes.length; byteIndex += 4) {
            data[byteIndex] = sourceBytes[byteIndex + 2];
            data[byteIndex + 1] = sourceBytes[byteIndex + 1];
            data[byteIndex + 2] = sourceBytes[byteIndex];
            data[byteIndex + 3] = sourceBytes[byteIndex + 3];
          }
        else data.set(sourceBytes.subarray(0, data.length));
        context.putImageData(imageData, 0, 0);
        canvasUtils._canvasSourceCache.set(source, { canvas, resourceId: source._resourceId });
        return canvas;
      }
      if (isPremultiplied) {
        let canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
        let context = canvas.getContext("2d", { willReadFrequently: true });
        canvas.width = source.pixelWidth;
        canvas.height = source.pixelHeight;
        context.drawImage(resource, 0, 0);
        let imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        let data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          let alpha = data[i + 3];
          if (alpha > 0) {
            let alphaScale = 255 / alpha;
            data[i] = Math.min(255, data[i] * alphaScale + 0.5);
            data[i + 1] = Math.min(255, data[i + 1] * alphaScale + 0.5);
            data[i + 2] = Math.min(255, data[i + 2] * alphaScale + 0.5);
          }
        }
        context.putImageData(imageData, 0, 0);
        canvasUtils._unpremultipliedCache.set(source, { canvas, resourceId: source._resourceId });
        return canvas;
      }
      if (hasResourceSizeMismatch) {
        let cachedSource = canvasUtils._canvasSourceCache.get(source);
        if (cachedSource?.resourceId === source._resourceId) return cachedSource.canvas;
        let canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
        let context = canvas.getContext("2d");
        canvas.width = source.pixelWidth;
        canvas.height = source.pixelHeight;
        context.drawImage(resource, 0, 0);
        canvasUtils._canvasSourceCache.set(source, { canvas, resourceId: source._resourceId });
        return canvas;
      }
      return resource;
    }, "getCanvasSource"),
    getTintedCanvas: __name((textureHolder, tint) => {
      let texture = textureHolder.texture;
      let tintHex = ColorClass.shared.setValue(tint).toHex();
      let tintCache = texture.tintCache || (texture.tintCache = {});
      let cachedTint = tintCache[tintHex];
      let resourceId = texture.source._resourceId;
      if (cachedTint?.tintId === resourceId) return cachedTint;
      let tintCanvas = cachedTint && "getContext" in cachedTint ? cachedTint : DOMAdapter.get().createCanvas();
      canvasUtils.tintMethod(texture, tint, tintCanvas);
      tintCanvas.tintId = resourceId;
      if (canvasUtils.convertTintToImage && tintCanvas.toDataURL !== void 0) {
        let image = DOMAdapter.get().createImage();
        image.src = tintCanvas.toDataURL();
        image.tintId = resourceId;
        tintCache[tintHex] = image;
      } else tintCache[tintHex] = tintCanvas;
      return tintCache[tintHex];
    }, "getTintedCanvas"),
    getTintedPattern: __name((texture, tint) => {
      let tintHex = ColorClass.shared.setValue(tint).toHex();
      let patternCache = texture.patternCache || (texture.patternCache = {});
      let resourceId = texture.source._resourceId;
      let pattern = patternCache[tintHex];
      pattern?.tintId === resourceId ||
        (canvasUtils.canvas || (canvasUtils.canvas = DOMAdapter.get().createCanvas()),
        canvasUtils.tintMethod(texture, tint, canvasUtils.canvas),
        (pattern = canvasUtils.canvas.getContext("2d").createPattern(canvasUtils.canvas, "repeat")),
        (pattern.tintId = resourceId),
        (patternCache[tintHex] = pattern));
      return pattern;
    }, "getTintedPattern"),
    applyPatternTransform: __name((context, matrix, invert = true) => {
      if (!matrix) return;
      let patternContext = context;
      if (!patternContext.setTransform) return;
      let DOMMatrix = globalThis.DOMMatrix;
      if (!DOMMatrix) return;
      let patternMatrix = new DOMMatrix([matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty]);
      patternContext.setTransform(invert ? patternMatrix.inverse() : patternMatrix);
    }, "applyPatternTransform"),
    tintWithMultiply: __name((texture, tint, canvas) => {
      let context = canvas.getContext("2d");
      let frame = texture.frame.clone();
      let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
      let rotate = texture.rotate;
      frame.x *= resolution;
      frame.y *= resolution;
      frame.width *= resolution;
      frame.height *= resolution;
      let isVertical = groupD8.isVertical(rotate);
      let targetWidth = isVertical ? frame.height : frame.width;
      let targetHeight = isVertical ? frame.width : frame.height;
      canvas.width = Math.ceil(targetWidth);
      canvas.height = Math.ceil(targetHeight);
      context.save();
      if (tint !== 16777215) {
        context.fillStyle = ColorClass.shared.setValue(tint).toHex();
        context.fillRect(0, 0, targetWidth, targetHeight);
        context.globalCompositeOperation = "multiply";
      }
      let canvasSource = canvasUtils.getCanvasSource(texture);
      if (!canvasSource) {
        context.restore();
        return;
      }
      if (rotate) {
        canvasUtils._applyInverseRotation(context, rotate, frame.width, frame.height);
      }
      context.drawImage(canvasSource, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
      if (tint !== 16777215) {
        context.globalCompositeOperation = "destination-atop";
        context.drawImage(canvasSource, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
      }
      context.restore();
    }, "tintWithMultiply"),
    tintWithOverlay: __name((texture, tint, canvas) => {
      let context = canvas.getContext("2d");
      let frame = texture.frame.clone();
      let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
      let rotate = texture.rotate;
      frame.x *= resolution;
      frame.y *= resolution;
      frame.width *= resolution;
      frame.height *= resolution;
      let isVertical = groupD8.isVertical(rotate);
      let targetWidth = isVertical ? frame.height : frame.width;
      let targetHeight = isVertical ? frame.width : frame.height;
      canvas.width = Math.ceil(targetWidth);
      canvas.height = Math.ceil(targetHeight);
      context.save();
      context.globalCompositeOperation = "copy";
      context.fillStyle = ColorClass.shared.setValue(tint).toHex();
      context.fillRect(0, 0, targetWidth, targetHeight);
      context.globalCompositeOperation = "destination-atop";
      let canvasSource = canvasUtils.getCanvasSource(texture);
      if (!canvasSource) {
        context.restore();
        return;
      }
      if (rotate) {
        canvasUtils._applyInverseRotation(context, rotate, frame.width, frame.height);
      }
      context.drawImage(canvasSource, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
      context.restore();
    }, "tintWithOverlay"),
    tintWithPerPixel: __name((texture, tint, canvas) => {
      let context = canvas.getContext("2d");
      let frame = texture.frame.clone();
      let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
      let rotate = texture.rotate;
      frame.x *= resolution;
      frame.y *= resolution;
      frame.width *= resolution;
      frame.height *= resolution;
      let isVertical = groupD8.isVertical(rotate);
      let targetWidth = isVertical ? frame.height : frame.width;
      let targetHeight = isVertical ? frame.width : frame.height;
      canvas.width = Math.ceil(targetWidth);
      canvas.height = Math.ceil(targetHeight);
      context.save();
      context.globalCompositeOperation = "copy";
      let canvasSource = canvasUtils.getCanvasSource(texture);
      if (!canvasSource) {
        context.restore();
        return;
      }
      if (rotate) {
        canvasUtils._applyInverseRotation(context, rotate, frame.width, frame.height);
      }
      context.drawImage(canvasSource, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
      context.restore();
      let red = (tint >> 16) & 255;
      let green = (tint >> 8) & 255;
      let blue = tint & 255;
      let imageData = context.getImageData(0, 0, targetWidth, targetHeight);
      let data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        data[i] = (data[i] * red) / 255;
        data[i + 1] = (data[i + 1] * green) / 255;
        data[i + 2] = (data[i + 2] * blue) / 255;
      }
      context.putImageData(imageData, 0, 0);
    }, "tintWithPerPixel"),
    _applyInverseRotation: __name((context, rotate, width, height) => {
      let inverseRotation = groupD8.inv(rotate);
      let inverseUX = groupD8.uX(inverseRotation);
      let inverseUY = groupD8.uY(inverseRotation);
      let inverseVX = groupD8.vX(inverseRotation);
      let inverseVY = groupD8.vY(inverseRotation);
      let offsetX = -Math.min(0, inverseUX * width, inverseVX * height, inverseUX * width + inverseVX * height);
      let offsetY = -Math.min(0, inverseUY * width, inverseVY * height, inverseUY * width + inverseVY * height);
      context.transform(inverseUX, inverseUY, inverseVX, inverseVY, offsetX, offsetY);
    }, "_applyInverseRotation"),
  };
});
