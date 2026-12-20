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
    set textureStyle(textureStyle) {
      deprecation(
        v8_21_0,
        "TexturePool.textureStyle is no longer used, pooled textures carry their own style. Pass scaleMode in the request instead.",
      );
      this._textureStyle = textureStyle;
    }
    get enableFullScreen() {
      deprecation(
        v8_21_0,
        "TexturePool.enableFullScreen is no longer used, the pool sizes textures to the screens registered with setScreenSize.",
      );
      return this._enableFullScreen;
    }
    set enableFullScreen(enableFullScreen) {
      deprecation(
        v8_21_0,
        "TexturePool.enableFullScreen is no longer used, the pool sizes textures to the screens registered with setScreenSize.",
      );
      this._enableFullScreen = enableFullScreen;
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
      let format = t.format ?? this.textureOptions.format ?? TextureSourceRef.defaultOptions.format;
      let scaleMode = t.scaleMode ?? this.textureOptions.scaleMode ?? PixiTextureStyle.defaultOptions.scaleMode;
      let textureSourceRef = new TextureSourceRef({
        ...this.textureOptions,
        width: t.width,
        height: t.height,
        resolution: 1,
        antialias: t.antialias ?? false,
        autoGarbageCollect: false,
        autoGenerateMipmaps: t.autoGenerateMipmaps ?? false,
        format,
        scaleMode,
      });
      return new Texture({ source: textureSourceRef, label: `texturePool_${pooledTextureCount++}` });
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
      let width = t.width;
      let height = t.height;
      let resolution = t.resolution ?? 1;
      let antialias = t.antialias ?? false;
      let autoGenerateMipmaps = t.autoGenerateMipmaps ?? false;
      let format = t.format ?? this.textureOptions.format ?? TextureSourceRef.defaultOptions.format;
      let scaleMode = t.scaleMode ?? this.textureOptions.scaleMode ?? PixiTextureStyle.defaultOptions.scaleMode;
      let { width: optimalSize, height: optimalSize2 } = this.getOptimalSize(width, height, resolution);
      if (optimalSize > maxTexturePoolKeySize || optimalSize2 > maxTexturePoolKeySize) {
        warn(
          `TexturePool: ${optimalSize}x${optimalSize2} is larger than the ${maxTexturePoolKeySize}px pool key limit, textures of this size may be pooled together`,
        );
      }
      let _ = bucketKey(optimalSize, optimalSize2, antialias, autoGenerateMipmaps, format, scaleMode);
      let u = this._buckets.get(_);
      if (!u) {
        u = [];
        this._buckets.set(_, u);
      }
      let p = u.pop();
      if (!p) {
        p = this.createTexture({
          width: optimalSize,
          height: optimalSize2,
          antialias,
          autoGenerateMipmaps,
          format,
          scaleMode,
        });
        this._poolStyle[p.uid] = p.source.style;
      }
      p.source._resolution = resolution;
      p.source.width = optimalSize / resolution;
      p.source.height = optimalSize2 / resolution;
      p.source.pixelWidth = optimalSize;
      p.source.pixelHeight = optimalSize2;
      p.frame.x = 0;
      p.frame.y = 0;
      p.frame.width = width;
      p.frame.height = height;
      p.updateUvs();
      this._poolKey[p.uid] = _;
      return p;
    }
    getOptimalSize(e, t, r = 1) {
      let a = Math.ceil(e * r - 1e-6);
      let s = Math.ceil(t * r - 1e-6);
      let o = nextPow2(a);
      let fittingWidth = this._screens.getFittingWidth(a);
      let c = nextPow2(s);
      let fittingHeight = this._screens.getFittingHeight(s);
      return {
        width: fittingWidth !== void 0 ? Math.min(fittingWidth, o) : o,
        height: fittingHeight !== void 0 ? Math.min(fittingHeight, c) : c,
      };
    }
    getSameSizeTexture(e, antialias = false) {
      let source = e.source;
      return this.getOptimalTexture({ width: e.width, height: e.height, resolution: source._resolution, antialias });
    }
    returnTexture(e, t = false) {
      let uid = e.uid;
      let a = this._poolKey[uid];
      if (a === void 0) {
        warn("TexturePool: returnTexture was passed a texture that did not come from this pool, ignoring it");
        return;
      }
      let s = this._poolStyle[uid];
      if (t && e.source.style !== s) {
        e.source.style = s;
      }
      let o = this._buckets.get(a);
      if (!o) {
        delete this._poolKey[uid];
        delete this._poolStyle[uid];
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
      for (let i = 0; i < e.length; i++) {
        let a = e[i];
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
