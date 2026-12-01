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
      let e = i.source;
      let t = e?.resource;
      if (!t) return null;
      let r = e.alphaMode === "premultiplied-alpha";
      let a = e.resourceWidth ?? e.pixelWidth;
      let s = e.resourceHeight ?? e.pixelHeight;
      let o = a !== e.pixelWidth || s !== e.pixelHeight;
      if (r) {
        if ((t instanceof HTMLCanvasElement || (typeof OffscreenCanvas < "u" && t instanceof OffscreenCanvas)) && !o)
          return t;
        let d = canvasUtils._unpremultipliedCache.get(e);
        if (d?.resourceId === e._resourceId) return d.canvas;
      }
      if (
        t instanceof Uint8Array ||
        t instanceof Uint8ClampedArray ||
        t instanceof Int8Array ||
        t instanceof Uint16Array ||
        t instanceof Int16Array ||
        t instanceof Uint32Array ||
        t instanceof Int32Array ||
        t instanceof Float32Array ||
        t instanceof ArrayBuffer
      ) {
        let d = canvasUtils._canvasSourceCache.get(e);
        if (d?.resourceId === e._resourceId) return d.canvas;
        let c = DOMAdapter.get().createCanvas(e.pixelWidth, e.pixelHeight);
        let f = c.getContext("2d");
        let l = f.createImageData(e.pixelWidth, e.pixelHeight);
        let b = l.data;
        let _ = t instanceof ArrayBuffer ? new Uint8Array(t) : new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
        if (e.format === "bgra8unorm")
          for (let u = 0; u < b.length && u + 3 < _.length; u += 4) {
            b[u] = _[u + 2];
            b[u + 1] = _[u + 1];
            b[u + 2] = _[u];
            b[u + 3] = _[u + 3];
          }
        else b.set(_.subarray(0, b.length));
        f.putImageData(l, 0, 0);
        canvasUtils._canvasSourceCache.set(e, { canvas: c, resourceId: e._resourceId });
        return c;
      }
      if (r) {
        let d = DOMAdapter.get().createCanvas(e.pixelWidth, e.pixelHeight);
        let c = d.getContext("2d", { willReadFrequently: true });
        d.width = e.pixelWidth;
        d.height = e.pixelHeight;
        c.drawImage(t, 0, 0);
        let f = c.getImageData(0, 0, d.width, d.height);
        let l = f.data;
        for (let b = 0; b < l.length; b += 4) {
          let _ = l[b + 3];
          if (_ > 0) {
            let u = 255 / _;
            l[b] = Math.min(255, l[b] * u + 0.5);
            l[b + 1] = Math.min(255, l[b + 1] * u + 0.5);
            l[b + 2] = Math.min(255, l[b + 2] * u + 0.5);
          }
        }
        c.putImageData(f, 0, 0);
        canvasUtils._unpremultipliedCache.set(e, { canvas: d, resourceId: e._resourceId });
        return d;
      }
      if (o) {
        let d = canvasUtils._canvasSourceCache.get(e);
        if (d?.resourceId === e._resourceId) return d.canvas;
        let c = DOMAdapter.get().createCanvas(e.pixelWidth, e.pixelHeight);
        let f = c.getContext("2d");
        c.width = e.pixelWidth;
        c.height = e.pixelHeight;
        f.drawImage(t, 0, 0);
        canvasUtils._canvasSourceCache.set(e, { canvas: c, resourceId: e._resourceId });
        return c;
      }
      return t;
    }, "getCanvasSource"),
    getTintedCanvas: __name((i, e) => {
      let t = i.texture;
      let r = ___a.shared.setValue(e).toHex();
      let a = t.tintCache || (t.tintCache = {});
      let s = a[r];
      let o = t.source._resourceId;
      if (s?.tintId === o) return s;
      let d = s && "getContext" in s ? s : DOMAdapter.get().createCanvas();
      canvasUtils.tintMethod(t, e, d);
      d.tintId = o;
      if (canvasUtils.convertTintToImage && d.toDataURL !== void 0) {
        let c = DOMAdapter.get().createImage();
        c.src = d.toDataURL();
        c.tintId = o;
        a[r] = c;
      } else a[r] = d;
      return a[r];
    }, "getTintedCanvas"),
    getTintedPattern: __name((i, e) => {
      let t = ___a.shared.setValue(e).toHex();
      let r = i.patternCache || (i.patternCache = {});
      let a = i.source._resourceId;
      let s = r[t];
      s?.tintId === a ||
        (canvasUtils.canvas || (canvasUtils.canvas = DOMAdapter.get().createCanvas()),
        canvasUtils.tintMethod(i, e, canvasUtils.canvas),
        (s = canvasUtils.canvas.getContext("2d").createPattern(canvasUtils.canvas, "repeat")),
        (s.tintId = a),
        (r[t] = s));
      return s;
    }, "getTintedPattern"),
    applyPatternTransform: __name((i, e, t = true) => {
      if (!e) return;
      let r = i;
      if (!r.setTransform) return;
      let a = globalThis.DOMMatrix;
      if (!a) return;
      let s = new a([e.a, e.b, e.c, e.d, e.tx, e.ty]);
      r.setTransform(t ? s.inverse() : s);
    }, "applyPatternTransform"),
    tintWithMultiply: __name((i, e, t) => {
      let r = t.getContext("2d");
      let a = i.frame.clone();
      let s = i.source._resolution ?? i.source.resolution ?? 1;
      let o = i.rotate;
      a.x *= s;
      a.y *= s;
      a.width *= s;
      a.height *= s;
      let d = groupD8.isVertical(o);
      let c = d ? a.height : a.width;
      let f = d ? a.width : a.height;
      t.width = Math.ceil(c);
      t.height = Math.ceil(f);
      r.save();
      if (e !== 16777215) {
        r.fillStyle = ___a.shared.setValue(e).toHex();
        r.fillRect(0, 0, c, f);
        r.globalCompositeOperation = "multiply";
      }
      let l = canvasUtils.getCanvasSource(i);
      if (!l) {
        r.restore();
        return;
      }
      if (o) {
        canvasUtils._applyInverseRotation(r, o, a.width, a.height);
      }
      r.drawImage(l, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      if (e !== 16777215) {
        r.globalCompositeOperation = "destination-atop";
        r.drawImage(l, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      }
      r.restore();
    }, "tintWithMultiply"),
    tintWithOverlay: __name((i, e, t) => {
      let r = t.getContext("2d");
      let a = i.frame.clone();
      let s = i.source._resolution ?? i.source.resolution ?? 1;
      let o = i.rotate;
      a.x *= s;
      a.y *= s;
      a.width *= s;
      a.height *= s;
      let d = groupD8.isVertical(o);
      let c = d ? a.height : a.width;
      let f = d ? a.width : a.height;
      t.width = Math.ceil(c);
      t.height = Math.ceil(f);
      r.save();
      r.globalCompositeOperation = "copy";
      r.fillStyle = ___a.shared.setValue(e).toHex();
      r.fillRect(0, 0, c, f);
      r.globalCompositeOperation = "destination-atop";
      let l = canvasUtils.getCanvasSource(i);
      if (!l) {
        r.restore();
        return;
      }
      if (o) {
        canvasUtils._applyInverseRotation(r, o, a.width, a.height);
      }
      r.drawImage(l, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      r.restore();
    }, "tintWithOverlay"),
    tintWithPerPixel: __name((i, e, t) => {
      let r = t.getContext("2d");
      let a = i.frame.clone();
      let s = i.source._resolution ?? i.source.resolution ?? 1;
      let o = i.rotate;
      a.x *= s;
      a.y *= s;
      a.width *= s;
      a.height *= s;
      let d = groupD8.isVertical(o);
      let c = d ? a.height : a.width;
      let f = d ? a.width : a.height;
      t.width = Math.ceil(c);
      t.height = Math.ceil(f);
      r.save();
      r.globalCompositeOperation = "copy";
      let l = canvasUtils.getCanvasSource(i);
      if (!l) {
        r.restore();
        return;
      }
      if (o) {
        canvasUtils._applyInverseRotation(r, o, a.width, a.height);
      }
      r.drawImage(l, a.x, a.y, a.width, a.height, 0, 0, a.width, a.height);
      r.restore();
      let b = (e >> 16) & 255;
      let _ = (e >> 8) & 255;
      let u = e & 255;
      let p = r.getImageData(0, 0, c, f);
      let m = p.data;
      for (let v = 0; v < m.length; v += 4) {
        m[v] = (m[v] * b) / 255;
        m[v + 1] = (m[v + 1] * _) / 255;
        m[v + 2] = (m[v + 2] * u) / 255;
      }
      r.putImageData(p, 0, 0);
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
