function formatId(i) {
  let e = formatIds[i];
  return e !== void 0 ? e : (formatIds[i] = nextFormatId++);
}
function bucketKey(i, e, t, r, a, s) {
  return (
    (i << 17) +
    (e << 2) +
    ((r ? 1 : 0) << 1) +
    (t ? 1 : 0) +
    (s === "nearest" ? 1 : 0) * scaleModeKeyMultiplier +
    formatId(a) * formatKeyMultiplier
  );
}
var pooledTextureCount;
var maxTexturePoolKeySize;
var scaleModeKeyMultiplier;
var formatKeyMultiplier;
var formatIds;
var nextFormatId;
var TexturePoolClass;
var TexturePool;
var initTexturePool = __esm(() => {
  "use strict";

  initPow2();
  initDeprecation();
  initWarn();
  initGlobalResourceRegistry();
  initTextureSource();
  initTexture();
  initTextureStyle();
  initScreenSizeRegistry();
  pooledTextureCount = 0;
  maxTexturePoolKeySize = 32767;
  scaleModeKeyMultiplier = 4294967296;
  formatKeyMultiplier = 8589934592;
  formatIds = Object.create(null);
  nextFormatId = 0;
  __name(formatId, "formatId");
  __name(bucketKey, "bucketKey");
  TexturePoolClass = class {
    static {
      __name(this, "TexturePoolClass");
    }
    constructor(e) {
      this._buckets = new Map();
      this._poolKey = Object.create(null);
      this._poolStyle = Object.create(null);
      this._screens = new ScreenSizeRegistry();
      this._enableFullScreen = false;
      this.textureOptions = e || {};
    }
    get textureStyle() {
      deprecation(
        v8_21_0,
        "TexturePool.textureStyle is no longer used, pooled textures carry their own style. Pass scaleMode in the request instead.",
      );
      if (!this._textureStyle) {
        this._textureStyle = new PixiTextureStyle(this.textureOptions);
      }
      return this._textureStyle;
    }
    set textureStyle(e) {
      deprecation(
        v8_21_0,
        "TexturePool.textureStyle is no longer used, pooled textures carry their own style. Pass scaleMode in the request instead.",
      );
      this._textureStyle = e;
    }
    get enableFullScreen() {
      deprecation(
        v8_21_0,
        "TexturePool.enableFullScreen is no longer used, the pool sizes textures to the screens registered with setScreenSize.",
      );
      return this._enableFullScreen;
    }
    set enableFullScreen(e) {
      deprecation(
        v8_21_0,
        "TexturePool.enableFullScreen is no longer used, the pool sizes textures to the screens registered with setScreenSize.",
      );
      this._enableFullScreen = e;
    }
    createTexture(...e) {
      let t = e[0];
      if (typeof t == "number") {
        deprecation(
          v8_21_0,
          "TexturePool.createTexture params are now an options object. See params: { width, height, antialias, autoGenerateMipmaps }",
        );
        t = { width: t, height: e[1], antialias: e[2] ?? false, autoGenerateMipmaps: e[3] ?? false };
      }
      let r = t.format ?? this.textureOptions.format ?? TextureSourceRef.defaultOptions.format;
      let a = t.scaleMode ?? this.textureOptions.scaleMode ?? PixiTextureStyle.defaultOptions.scaleMode;
      let s = new TextureSourceRef({
        ...this.textureOptions,
        width: t.width,
        height: t.height,
        resolution: 1,
        antialias: t.antialias ?? false,
        autoGarbageCollect: false,
        autoGenerateMipmaps: t.autoGenerateMipmaps ?? false,
        format: r,
        scaleMode: a,
      });
      return new Texture({ source: s, label: `texturePool_${pooledTextureCount++}` });
    }
    getOptimalTexture(...e) {
      let t = e[0];
      if (typeof t == "number") {
        deprecation(
          v8_21_0,
          "TexturePool.getOptimalTexture params are now an options object. See params: { width, height, resolution, antialias, autoGenerateMipmaps }",
        );
        t = {
          width: t,
          height: e[1],
          resolution: e[2] ?? 1,
          antialias: e[3] ?? false,
          autoGenerateMipmaps: e[4] ?? false,
        };
      }
      let r = t.width;
      let a = t.height;
      let s = t.resolution ?? 1;
      let o = t.antialias ?? false;
      let d = t.autoGenerateMipmaps ?? false;
      let c = t.format ?? this.textureOptions.format ?? TextureSourceRef.defaultOptions.format;
      let f = t.scaleMode ?? this.textureOptions.scaleMode ?? PixiTextureStyle.defaultOptions.scaleMode;
      let { width: l, height: b } = this.getOptimalSize(r, a, s);
      if (l > maxTexturePoolKeySize || b > maxTexturePoolKeySize) {
        warn(
          `TexturePool: ${l}x${b} is larger than the ${maxTexturePoolKeySize}px pool key limit, textures of this size may be pooled together`,
        );
      }
      let _ = bucketKey(l, b, o, d, c, f);
      let u = this._buckets.get(_);
      if (!u) {
        u = [];
        this._buckets.set(_, u);
      }
      let p = u.pop();
      if (!p) {
        p = this.createTexture({ width: l, height: b, antialias: o, autoGenerateMipmaps: d, format: c, scaleMode: f });
        this._poolStyle[p.uid] = p.source.style;
      }
      p.source._resolution = s;
      p.source.width = l / s;
      p.source.height = b / s;
      p.source.pixelWidth = l;
      p.source.pixelHeight = b;
      p.frame.x = 0;
      p.frame.y = 0;
      p.frame.width = r;
      p.frame.height = a;
      p.updateUvs();
      this._poolKey[p.uid] = _;
      return p;
    }
    getOptimalSize(e, t, r = 1) {
      let a = Math.ceil(e * r - 1e-6);
      let s = Math.ceil(t * r - 1e-6);
      let o = nextPow2(a);
      let d = this._screens.getFittingWidth(a);
      let c = nextPow2(s);
      let f = this._screens.getFittingHeight(s);
      return { width: d !== void 0 ? Math.min(d, o) : o, height: f !== void 0 ? Math.min(f, c) : c };
    }
    getSameSizeTexture(e, t = false) {
      let r = e.source;
      return this.getOptimalTexture({ width: e.width, height: e.height, resolution: r._resolution, antialias: t });
    }
    returnTexture(e, t = false) {
      let r = e.uid;
      let a = this._poolKey[r];
      if (a === void 0) {
        warn("TexturePool: returnTexture was passed a texture that did not come from this pool, ignoring it");
        return;
      }
      let s = this._poolStyle[r];
      if (t && e.source.style !== s) {
        e.source.style = s;
      }
      let o = this._buckets.get(a);
      if (!o) {
        delete this._poolKey[r];
        delete this._poolStyle[r];
        e.destroy(true);
        return;
      }
      o.push(e);
    }
    setScreenSize(e, t, r) {
      if (this._screens.set(e, t, r)) {
        this._pruneScreenTextures();
      }
    }
    removeScreen(e) {
      if (this._screens.remove(e)) {
        this._pruneScreenTextures();
      }
    }
    _pruneScreenTextures() {
      for (let [e, t] of this._buckets) {
        let r = e >>> 0;
        let a = r >>> 17;
        let s = (r >>> 2) & 32767;
        if (!((isPow2(a) || this._screens.hasWidth(a)) && (isPow2(s) || this._screens.hasHeight(s)))) {
          this._dropTextures(t, true);
          this._buckets.delete(e);
        }
      }
    }
    _dropTextures(e, t) {
      for (let r = 0; r < e.length; r++) {
        let a = e[r];
        delete this._poolKey[a.uid];
        delete this._poolStyle[a.uid];
        if (t) {
          a.destroy(true);
        }
      }
    }
    clear(e) {
      for (let t of this._buckets.values()) this._dropTextures(t, e !== false);
      this._buckets.clear();
    }
  };
  TexturePool = new TexturePoolClass();
  GlobalResourceRegistry.register(TexturePool);
});
