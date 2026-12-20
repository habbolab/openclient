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
    canUseMultiply: canUseNewCanvasBlendModes(),
    tintMethod: null,
    _canvasSourceCache: new WeakMap(),
    _unpremultipliedCache: new WeakMap(),
    getCanvasSource: __name((i) => {
      let source = i.source;
      let resource = source?.resource;
      if (!resource) return null;
      let r = source.alphaMode === "premultiplied-alpha";
      let resourceWidth = source.resourceWidth ?? source.pixelWidth;
      let resourceHeight = source.resourceHeight ?? source.pixelHeight;
      let o = resourceWidth !== source.pixelWidth || resourceHeight !== source.pixelHeight;
      if (r) {
        if (
          (resource instanceof HTMLCanvasElement ||
            (typeof OffscreenCanvas < "u" && resource instanceof OffscreenCanvas)) &&
          !o
        )
          return resource;
        let d = canvasUtils._unpremultipliedCache.get(source);
        if (d?.resourceId === source._resourceId) return d.canvas;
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
        let d = canvasUtils._canvasSourceCache.get(source);
        if (d?.resourceId === source._resourceId) return d.canvas;
        let canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
        let context = canvas.getContext("2d");
        let imageData = context.createImageData(source.pixelWidth, source.pixelHeight);
        let data = imageData.data;
        let _ =
          resource instanceof ArrayBuffer
            ? new Uint8Array(resource)
            : new Uint8Array(resource.buffer, resource.byteOffset, resource.byteLength);
        if (source.format === "bgra8unorm")
          for (let u = 0; u < data.length && u + 3 < _.length; u += 4) {
            data[u] = _[u + 2];
            data[u + 1] = _[u + 1];
            data[u + 2] = _[u];
            data[u + 3] = _[u + 3];
          }
        else data.set(_.subarray(0, data.length));
        context.putImageData(imageData, 0, 0);
        canvasUtils._canvasSourceCache.set(source, { canvas, resourceId: source._resourceId });
        return canvas;
      }
      if (r) {
        let canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
        let context = canvas.getContext("2d", { willReadFrequently: true });
        canvas.width = source.pixelWidth;
        canvas.height = source.pixelHeight;
        context.drawImage(resource, 0, 0);
        let imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        let data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          let _ = data[i + 3];
          if (_ > 0) {
            let u = 255 / _;
            data[i] = Math.min(255, data[i] * u + 0.5);
            data[i + 1] = Math.min(255, data[i + 1] * u + 0.5);
            data[i + 2] = Math.min(255, data[i + 2] * u + 0.5);
          }
        }
        context.putImageData(imageData, 0, 0);
        canvasUtils._unpremultipliedCache.set(source, { canvas, resourceId: source._resourceId });
        return canvas;
      }
      if (o) {
        let d = canvasUtils._canvasSourceCache.get(source);
        if (d?.resourceId === source._resourceId) return d.canvas;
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
    getTintedCanvas: __name((i, e) => {
      let texture = i.texture;
      let r = ___a.shared.setValue(e).toHex();
      let tintCache = texture.tintCache || (texture.tintCache = {});
      let s = tintCache[r];
      let resourceId = texture.source._resourceId;
      if (s?.tintId === resourceId) return s;
      let d = s && "getContext" in s ? s : DOMAdapter.get().createCanvas();
      canvasUtils.tintMethod(texture, e, d);
      d.tintId = resourceId;
      if (canvasUtils.convertTintToImage && d.toDataURL !== void 0) {
        let image = DOMAdapter.get().createImage();
        image.src = d.toDataURL();
        image.tintId = resourceId;
        tintCache[r] = image;
      } else tintCache[r] = d;
      return tintCache[r];
    }, "getTintedCanvas"),
    getTintedPattern: __name((i, e) => {
      let t = ___a.shared.setValue(e).toHex();
      let patternCache = i.patternCache || (i.patternCache = {});
      let resourceId = i.source._resourceId;
      let s = patternCache[t];
      s?.tintId === resourceId ||
        (canvasUtils.canvas || (canvasUtils.canvas = DOMAdapter.get().createCanvas()),
        canvasUtils.tintMethod(i, e, canvasUtils.canvas),
        (s = canvasUtils.canvas.getContext("2d").createPattern(canvasUtils.canvas, "repeat")),
        (s.tintId = resourceId),
        (patternCache[t] = s));
      return s;
    }, "getTintedPattern"),
    applyPatternTransform: __name((i, e, t = true) => {
      if (!e) return;
      let r = i;
      if (!r.setTransform) return;
      let DOMMatrix = globalThis.DOMMatrix;
      if (!DOMMatrix) return;
      let s = new DOMMatrix([e.a, e.b, e.c, e.d, e.tx, e.ty]);
      r.setTransform(t ? s.inverse() : s);
    }, "applyPatternTransform"),
    tintWithMultiply: __name((i, e, t) => {
      let context = t.getContext("2d");
      let a = i.frame.clone();
      let resolution = i.source._resolution ?? i.source.resolution ?? 1;
      let rotate = i.rotate;
      a.x *= resolution;
      a.y *= resolution;
      a.width *= resolution;
      a.height *= resolution;
      let d = groupD8.isVertical(rotate);
      let c = d ? a.height : a.width;
      let f = d ? a.width : a.height;
      t.width = Math.ceil(c);
      t.height = Math.ceil(f);
      context.save();
      if (e !== 16777215) {
        context.fillStyle = ___a.shared.setValue(e).toHex();
        context.fillRect(0, 0, c, f);
        context.globalCompositeOperation = "multiply";
      }
      let canvasSource = canvasUtils.getCanvasSource(i);
      if (!canvasSource) {
        context.restore();
        return;
      }
      if (rotate) {
        canvasUtils._applyInverseRotation(context, rotate, a.width, a.height);
      }
      context.drawImage(canvasSource, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      if (e !== 16777215) {
        context.globalCompositeOperation = "destination-atop";
        context.drawImage(canvasSource, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      }
      context.restore();
    }, "tintWithMultiply"),
    tintWithOverlay: __name((i, e, t) => {
      let context = t.getContext("2d");
      let a = i.frame.clone();
      let resolution = i.source._resolution ?? i.source.resolution ?? 1;
      let rotate = i.rotate;
      a.x *= resolution;
      a.y *= resolution;
      a.width *= resolution;
      a.height *= resolution;
      let d = groupD8.isVertical(rotate);
      let c = d ? a.height : a.width;
      let f = d ? a.width : a.height;
      t.width = Math.ceil(c);
      t.height = Math.ceil(f);
      context.save();
      context.globalCompositeOperation = "copy";
      context.fillStyle = ___a.shared.setValue(e).toHex();
      context.fillRect(0, 0, c, f);
      context.globalCompositeOperation = "destination-atop";
      let canvasSource = canvasUtils.getCanvasSource(i);
      if (!canvasSource) {
        context.restore();
        return;
      }
      if (rotate) {
        canvasUtils._applyInverseRotation(context, rotate, a.width, a.height);
      }
      context.drawImage(canvasSource, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      context.restore();
    }, "tintWithOverlay"),
    tintWithPerPixel: __name((i, e, t) => {
      let context = t.getContext("2d");
      let a = i.frame.clone();
      let resolution = i.source._resolution ?? i.source.resolution ?? 1;
      let rotate = i.rotate;
      a.x *= resolution;
      a.y *= resolution;
      a.width *= resolution;
      a.height *= resolution;
      let d = groupD8.isVertical(rotate);
      let c = d ? a.height : a.width;
      let f = d ? a.width : a.height;
      t.width = Math.ceil(c);
      t.height = Math.ceil(f);
      context.save();
      context.globalCompositeOperation = "copy";
      let canvasSource = canvasUtils.getCanvasSource(i);
      if (!canvasSource) {
        context.restore();
        return;
      }
      if (rotate) {
        canvasUtils._applyInverseRotation(context, rotate, a.width, a.height);
      }
      context.drawImage(canvasSource, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      context.restore();
      let b = (e >> 16) & 255;
      let _ = (e >> 8) & 255;
      let u = e & 255;
      let imageData = context.getImageData(0, 0, c, f);
      let data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        data[i] = (data[i] * b) / 255;
        data[i + 1] = (data[i + 1] * _) / 255;
        data[i + 2] = (data[i + 2] * u) / 255;
      }
      context.putImageData(imageData, 0, 0);
    }, "tintWithPerPixel"),
    _applyInverseRotation: __name((i, e, t, r) => {
      let a = groupD8.inv(e);
      let s = groupD8.uX(a);
      let o = groupD8.uY(a);
      let d = groupD8.vX(a);
      let c = groupD8.vY(a);
      let f = -Math.min(0, s * t, d * r, s * t + d * r);
      let l = -Math.min(0, o * t, c * r, o * t + c * r);
      i.transform(s, o, d, c, f, l);
    }, "_applyInverseRotation"),
  };
  canvasUtils.tintMethod = canvasUtils.canUseMultiply ? canvasUtils.tintWithMultiply : canvasUtils.tintWithPerPixel;
});
