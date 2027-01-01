function formatId(format) {
  let existingId = formatIds[format];
  return existingId !== void 0 ? existingId : (formatIds[format] = nextFormatId++);
}
function bucketKey(width, height, antialias, autoGenerateMipmaps, format, scaleMode) {
  return (
    (width << 17) +
    (height << 2) +
    ((autoGenerateMipmaps ? 1 : 0) << 1) +
    (antialias ? 1 : 0) +
    (scaleMode === "nearest" ? 1 : 0) * scaleModeKeyMultiplier +
    formatId(format) * formatKeyMultiplier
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

  initEventEmitter();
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
  TexturePoolClass = class extends EventEmitter {
    static {
      __name(this, "TexturePoolClass");
    }
    constructor(textureOptions) {
      super();
      this._buckets = new Map();
      this._poolKey = Object.create(null);
      this._poolStyle = Object.create(null);
      this._screens = new ScreenSizeRegistry();
      this._enableFullScreen = false;
      this.textureOptions = textureOptions || {};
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
    createTexture(...args) {
      let options = args[0];
      if (typeof options == "number") {
        deprecation(
          v8_21_0,
          "TexturePool.createTexture params are now an options object. See params: { width, height, antialias, autoGenerateMipmaps }",
        );
        options = {
          width: options,
          height: args[1],
          antialias: args[2] ?? false,
          autoGenerateMipmaps: args[3] ?? false,
        };
      }
      let format = options.format ?? this.textureOptions.format ?? TextureSourceRef.defaultOptions.format;
      let scaleMode = options.scaleMode ?? this.textureOptions.scaleMode ?? PixiTextureStyle.defaultOptions.scaleMode;
      let textureSourceRef = new TextureSourceRef({
        ...this.textureOptions,
        width: options.width,
        height: options.height,
        resolution: 1,
        antialias: options.antialias ?? false,
        autoGarbageCollect: false,
        autoGenerateMipmaps: options.autoGenerateMipmaps ?? false,
        format,
        scaleMode,
      });
      return new Texture({ source: textureSourceRef, label: `texturePool_${pooledTextureCount++}` });
    }
    getOptimalTexture(...args) {
      let options = args[0];
      if (typeof options == "number") {
        deprecation(
          v8_21_0,
          "TexturePool.getOptimalTexture params are now an options object. See params: { width, height, resolution, antialias, autoGenerateMipmaps }",
        );
        options = {
          width: options,
          height: args[1],
          resolution: args[2] ?? 1,
          antialias: args[3] ?? false,
          autoGenerateMipmaps: args[4] ?? false,
        };
      }
      let { width: optimalSize, height: optimalSize2 } = this.getOptimalSize(
        options.width,
        options.height,
        options.resolution ?? 1,
      );
      return this._getTexture(optimalSize, optimalSize2, options);
    }
    getAlignedTexture(texture, resolution, format) {
      let source = texture.source;
      let resolutionScale = resolution / source._resolution;
      return this._getTexture(
        Math.ceil(source.pixelWidth * resolutionScale - 1e-6),
        Math.ceil(source.pixelHeight * resolutionScale - 1e-6),
        { width: texture.frame.width, height: texture.frame.height, resolution, format },
      );
    }
    _getTexture(optimalWidth, optimalHeight, options) {
      let width = options.width;
      let height = options.height;
      let resolution = options.resolution ?? 1;
      let antialias = options.antialias ?? false;
      let autoGenerateMipmaps = options.autoGenerateMipmaps ?? false;
      let format = options.format ?? this.textureOptions.format ?? TextureSourceRef.defaultOptions.format;
      let scaleMode = options.scaleMode ?? this.textureOptions.scaleMode ?? PixiTextureStyle.defaultOptions.scaleMode;
      if (optimalWidth > maxTexturePoolKeySize || optimalHeight > maxTexturePoolKeySize) {
        warn(
          `TexturePool: ${optimalWidth}x${optimalHeight} is larger than the ${maxTexturePoolKeySize}px pool key limit, textures of this size may be pooled together`,
        );
      }
      let key = bucketKey(optimalWidth, optimalHeight, antialias, autoGenerateMipmaps, format, scaleMode);
      let bucket = this._buckets.get(key);
      if (!bucket) {
        bucket = [];
        this._buckets.set(key, bucket);
      }
      let texture = bucket.pop();
      if (!texture) {
        texture = this.createTexture({
          width: optimalWidth,
          height: optimalHeight,
          antialias,
          autoGenerateMipmaps,
          format,
          scaleMode,
        });
        this._poolStyle[texture.uid] = texture.source.style;
      }
      texture.source._resolution = resolution;
      texture.source.width = optimalWidth / resolution;
      texture.source.height = optimalHeight / resolution;
      texture.source.pixelWidth = optimalWidth;
      texture.source.pixelHeight = optimalHeight;
      texture.frame.x = 0;
      texture.frame.y = 0;
      texture.frame.width = width;
      texture.frame.height = height;
      texture.updateUvs();
      this._poolKey[texture.uid] = key;
      return texture;
    }
    getOptimalSize(width, height, resolution = 1) {
      let pixelWidth = Math.ceil(width * resolution - 1e-6);
      let pixelHeight = Math.ceil(height * resolution - 1e-6);
      let pow2Width = nextPow2(pixelWidth);
      let fittingWidth = this._screens.getFittingWidth(pixelWidth, resolution);
      let pow2Height = nextPow2(pixelHeight);
      let fittingHeight = this._screens.getFittingHeight(pixelHeight, resolution);
      return {
        width: fittingWidth !== void 0 ? Math.min(fittingWidth, pow2Width) : pow2Width,
        height: fittingHeight !== void 0 ? Math.min(fittingHeight, pow2Height) : pow2Height,
      };
    }
    getSameSizeTexture(texture, antialias = false) {
      let source = texture.source;
      return this.getOptimalTexture({
        width: texture.width,
        height: texture.height,
        resolution: source._resolution,
        antialias,
      });
    }
    returnTexture(texture, resetStyle = false) {
      let uid = texture.uid;
      let key = this._poolKey[uid];
      if (key === void 0) {
        warn("TexturePool: returnTexture was passed a texture that did not come from this pool, ignoring it");
        return;
      }
      let style = this._poolStyle[uid];
      if (resetStyle && texture.source.style !== style) {
        texture.source.style = style;
      }
      let bucket = this._buckets.get(key);
      if (!bucket) {
        this._dropTextures([texture], true);
        return;
      }
      bucket.push(texture);
    }
    setScreenSize(screenId, pixelWidth, pixelHeight, resolution = 1) {
      if (this._screens.set(screenId, pixelWidth, pixelHeight, resolution)) {
        this._pruneScreenTextures();
      }
    }
    removeScreen(screenId) {
      if (this._screens.remove(screenId)) {
        this._pruneScreenTextures();
      }
    }
    _pruneScreenTextures() {
      for (let [key, textures] of this._buckets) {
        let unsignedKey = key >>> 0;
        let width = unsignedKey >>> 17;
        let height = (unsignedKey >>> 2) & 32767;
        if (!(
          (isPow2(width) || this._screens.hasWidth(width)) &&
          (isPow2(height) || this._screens.hasHeight(height))
        )) {
          this._dropTextures(textures, true);
          this._buckets.delete(key);
        }
      }
    }
    _dropTextures(textures, destroyTextures) {
      if (destroyTextures && textures.length > 0) {
        this.emit("evict");
      }
      for (let i = 0; i < textures.length; i++) {
        let texture = textures[i];
        delete this._poolKey[texture.uid];
        delete this._poolStyle[texture.uid];
        if (destroyTextures) {
          texture.destroy(true);
        }
      }
    }
    clear(destroyOption) {
      for (let textures of this._buckets.values()) this._dropTextures(textures, destroyOption !== false);
      this._buckets.clear();
    }
  };
  TexturePool = new TexturePoolClass();
  GlobalResourceRegistry.register(TexturePool);
});
