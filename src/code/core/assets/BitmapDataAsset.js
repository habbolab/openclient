var bitmapDataAssetMarker = Symbol.for("habbo.core.BitmapDataAsset");
var BitmapDataAsset = class BitmapDataAsset {
  constructor(declaration, url = null) {
    this._declaration = declaration;
    this._url = url;
    Object.defineProperty(this, bitmapDataAssetMarker, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
    BitmapDataAsset._instanceCount += 1;
  }
  static {
    __name(this, "BitmapDataAsset");
  }
  name = "";
  static _instanceCount = 0;
  static _allocatedBitmapBytes = 0;
  static _cloneClassBitmapData = true;
  _disposed = false;
  _rectangle = null;
  _unknown = null;
  _bitmap_ = null;
  _offset = new FlashPoint(0, 0);
  _sourceRegion = null;
  _spriteSourceSize = null;
  _sourceSize = null;
  _nativeTexture = null;
  _sourceTexture = null;
  _objectUrl = null;
  _flipH = false;
  _flipV = false;
  _ownsBitmap = true;
  _ownsSourceTexture = false;
  _lazyBitmapFactory = null;
  _sourceRegionApplied = false;
  static [Symbol.hasInstance](value) {
    return typeof value == "object" && value !== null && value[bitmapDataAssetMarker] === true;
  }
  static createOpaqueMaskForTextureSource(source) {
    return source.habboOpaqueMapFactory?.();
  }
  static get instances() {
    return BitmapDataAsset._instanceCount;
  }
  static get allocatedByteCount() {
    return BitmapDataAsset._allocatedBitmapBytes;
  }
  get url() {
    return this._url;
  }
  get flipH() {
    return this._flipH;
  }
  get flipV() {
    return this._flipV;
  }
  get offset() {
    return this._offset ?? new FlashPoint();
  }
  get content() {
    if (this._bitmap_ == null) {
      this.prepareLazyContent();
    }
    this.applySourceRegion();
    return this._bitmap_;
  }
  get nativeTexture() {
    if (this._nativeTexture != null) return this._nativeTexture;
    let sourceTexture = this.resolveSourceTexture();
    if (sourceTexture == null) {
      if (this._bitmap_ == null) {
        this.prepareLazyContent();
      }
      sourceTexture = this._bitmap_ != null ? this.attachBitmapHitMask(this._bitmap_.texture, this._bitmap_) : null;
    }
    if (sourceTexture == null) return null;
    if (this._sourceRegion == null) {
      this._nativeTexture = sourceTexture;
      return this._nativeTexture;
    }
    let FrameClass = sourceTexture.frame.constructor;
    let TextureClass = sourceTexture.constructor;
    let frame = new FrameClass(
      Math.trunc(this._sourceRegion.x),
      Math.trunc(this._sourceRegion.y),
      Math.trunc(this._sourceRegion.width),
      Math.trunc(this._sourceRegion.height),
    );
    let origWidth = Math.max(1, Math.trunc(this._sourceSize?.x ?? this._rectangle?.width ?? this._sourceRegion.width));
    let origHeight = Math.max(
      1,
      Math.trunc(this._sourceSize?.y ?? this._rectangle?.height ?? this._sourceRegion.height),
    );
    let orig = new FrameClass(0, 0, origWidth, origHeight);
    let trim =
      this._spriteSourceSize != null
        ? new FrameClass(
            Math.trunc(this._spriteSourceSize.x),
            Math.trunc(this._spriteSourceSize.y),
            Math.trunc(frame.width),
            Math.trunc(frame.height),
          )
        : void 0;
    this._nativeTexture = new TextureClass({ source: sourceTexture.source, frame, orig, trim });
    return this._nativeTexture;
  }
  get declaration() {
    return this._declaration;
  }
  get disposed() {
    return this._disposed;
  }
  get rectangle() {
    if (this._rectangle == null)
      if (this._sourceSize != null)
        this._rectangle = new FlashRectangle(
          0,
          0,
          Math.max(1, Math.trunc(this._sourceSize.x)),
          Math.max(1, Math.trunc(this._sourceSize.y)),
        );
      else if (this._sourceRegion != null)
        this._rectangle = new FlashRectangle(
          0,
          0,
          Math.max(1, Math.trunc(this._sourceRegion.width)),
          Math.max(1, Math.trunc(this._sourceRegion.height)),
        );
      else {
        let nativeTexture = this.nativeTexture;
        if (nativeTexture != null)
          this._rectangle = new FlashRectangle(
            0,
            0,
            Math.max(1, Math.round(nativeTexture.orig.width)),
            Math.max(1, Math.round(nativeTexture.orig.height)),
          );
        else {
          let content = this.content;
          if (content != null) {
            this._rectangle = content.rect;
          }
        }
      }
    return this._rectangle ?? new FlashRectangle();
  }
  dispose() {
    if (!this._disposed) {
      BitmapDataAsset._instanceCount -= 1;
      if (this._bitmap_ != null)
        try {
          BitmapDataAsset._allocatedBitmapBytes -= this._bitmap_.width * this._bitmap_.height * 4;
          if (this._ownsBitmap) {
            this._bitmap_.dispose();
          }
        } catch {}
      if (this._unknown instanceof BitmapData) {
        if (this._ownsBitmap) {
          this._unknown.dispose();
        }
      } else {
        if (this._unknown instanceof Bitmap) {
          this._unknown.bitmapData?.dispose();
        } else {
          if (this._unknown instanceof ByteArray) {
            this._unknown.clear();
          }
        }
      }
      this._unknown = null;
      this.releaseTextures();
      this._bitmap_ = null;
      this._offset = null;
      this._sourceRegion = null;
      this._spriteSourceSize = null;
      this._sourceSize = null;
      this._declaration = null;
      this._url = null;
      this._rectangle = null;
      this._disposed = true;
    }
  }
  setUnknownContent(unknown) {
    if (this._bitmap_ != null) {
      if (this._bitmap_ === unknown) return;
      if (this._ownsBitmap) {
        this._bitmap_.dispose();
      }
    }
    this.releaseTextures();
    this._unknown = unknown;
    this._bitmap_ = null;
    this._lazyBitmapFactory = null;
    this._sourceRegionApplied = false;
  }
  setTextureContent(texture, options) {
    this.releaseTextures();
    this._unknown = null;
    this._bitmap_ = null;
    this._lazyBitmapFactory = options?.bitmapFactory ?? null;
    this._sourceTexture = texture;
    this._nativeTexture = texture;
    this._ownsSourceTexture = options?.ownsTexture ?? false;
    this._sourceRegionApplied = false;
    let alphaHitMaskFactory = options?.alphaHitMaskFactory ?? null;
    if (alphaHitMaskFactory != null) {
      let source = texture.source;
      if (source._alphaHitMaskProvider == null) {
        source._alphaHitMaskProvider = alphaHitMaskFactory;
      }
    }
  }
  prepareLazyContent() {
    if (this._bitmap_ == null && this._lazyBitmapFactory != null) {
      let lazyBitmap = this._lazyBitmapFactory();
      this._lazyBitmapFactory = null;
      if (lazyBitmap != null) {
        this._bitmap_ = lazyBitmap;
        this._ownsBitmap = true;
        BitmapDataAsset._allocatedBitmapBytes += this._bitmap_.width * this._bitmap_.height * 4;
        return;
      }
    }
    if (this._unknown != null) {
      if (typeof this._unknown == "function") {
        let instance = new this._unknown();
        if (
          instance instanceof Bitmap &&
          (BitmapDataAsset._cloneClassBitmapData
            ? ((this._bitmap_ = instance.bitmapData?.clone() ?? null), instance.bitmapData?.dispose())
            : ((this._bitmap_ = instance.bitmapData), (instance.bitmapData = null)),
          this._bitmap_ != null)
        ) {
          this._ownsBitmap = true;
          BitmapDataAsset._allocatedBitmapBytes += this._bitmap_.width * this._bitmap_.height * 4;
          this._unknown = null;
          return;
        }
        if (instance instanceof BitmapData) {
          this._bitmap_ = instance;
          this._ownsBitmap = true;
          this._unknown = null;
          return;
        }
      }
      if (this._unknown instanceof Bitmap) {
        this._bitmap_ = this._unknown.bitmapData;
        if (this._bitmap_ == null) throw new Error("Failed to convert Bitmap to BitmapDataAsset!");
        this._ownsBitmap = true;
        this._unknown = null;
        return;
      }
      if (this._unknown instanceof BitmapData) {
        this._bitmap_ = this._unknown;
        this._ownsBitmap = true;
        this._unknown = null;
        return;
      }
      if (this._unknown instanceof BitmapDataAsset) {
        this._bitmap_ = this._unknown.content;
        if (this._offset == null) {
          this._offset = this._unknown._offset?.clone() ?? new FlashPoint();
        }
        if (this._rectangle == null) {
          this._rectangle = this._unknown._rectangle?.clone() ?? null;
        }
        if (this._sourceRegion == null) {
          this._sourceRegion = this._unknown._sourceRegion?.clone() ?? null;
        }
        if (this._spriteSourceSize == null) {
          this._spriteSourceSize = this._unknown._spriteSourceSize?.clone() ?? null;
        }
        if (this._sourceSize == null) {
          this._sourceSize = this._unknown._sourceSize?.clone() ?? null;
        }
        this._ownsBitmap = false;
        if (this._bitmap_ == null) throw new Error("Failed to read content from BitmapDataAsset!");
        this._unknown = null;
        return;
      }
      if (this._unknown instanceof ByteArray)
        try {
          this._bitmap_ = new PngBitmapDataDecoder().decode(this._unknown);
          if (this._bitmap_ != null) {
            this._ownsBitmap = true;
            BitmapDataAsset._allocatedBitmapBytes += this._bitmap_.width * this._bitmap_.height * 4;
          }
        } finally {
          this._unknown = null;
        }
    }
  }
  setFromOtherAsset(soundAsset) {
    if (!(soundAsset instanceof BitmapDataAsset)) throw new Error("Provided asset should be of type BitmapDataAsset!");
    this.releaseTextures();
    this._unknown = null;
    this._bitmap_ = null;
    this._lazyBitmapFactory = soundAsset._lazyBitmapFactory;
    this._sourceTexture = soundAsset._sourceTexture;
    this._nativeTexture = soundAsset._nativeTexture;
    this._ownsSourceTexture = false;
    this._objectUrl = null;
    this._offset = soundAsset._offset?.clone() ?? new FlashPoint();
    this._rectangle = soundAsset._rectangle?.clone() ?? null;
    this._sourceRegion = soundAsset._sourceRegion?.clone() ?? null;
    this._spriteSourceSize = soundAsset._spriteSourceSize?.clone() ?? null;
    this._sourceSize = soundAsset._sourceSize?.clone() ?? null;
    this._flipH = soundAsset._flipH;
    this._flipV = soundAsset._flipV;
    this._sourceRegionApplied = soundAsset._sourceRegionApplied;
    if (soundAsset._bitmap_ != null) {
      this._bitmap_ = soundAsset._bitmap_;
      this._ownsBitmap = false;
      return;
    }
    if (soundAsset._unknown instanceof BitmapDataAsset) {
      this._unknown = soundAsset._unknown;
      this._ownsBitmap = false;
      return;
    }
    if (soundAsset._unknown instanceof BitmapData) {
      this._bitmap_ = soundAsset._unknown;
      this._ownsBitmap = false;
      return;
    }
    if (soundAsset._unknown instanceof Bitmap) {
      this._bitmap_ = soundAsset._unknown.bitmapData;
      this._ownsBitmap = false;
      return;
    }
    if (soundAsset._unknown instanceof ByteArray) {
      this._unknown = soundAsset._unknown.clone();
      this._ownsBitmap = true;
      return;
    }
    this._unknown = soundAsset._unknown;
    this._ownsBitmap = true;
  }
  setParamsDesc(paramsDesc) {
    this.releaseTextures();
    this._sourceRegionApplied = false;
    for (let param of this.normalizeParamsDesc(paramsDesc)) {
      let values = param.value.split(",");
      switch (param.key) {
        case "offset":
          this.offset.x = Number.parseInt(values[0] ?? "0", 10);
          this.offset.y = Number.parseInt(values[1] ?? "0", 10);
          break;
        case "region":
          if (this._rectangle == null) {
            this._rectangle = new FlashRectangle();
          }
          this._rectangle.x = Number.parseInt(values[0] ?? "0", 10);
          this._rectangle.y = Number.parseInt(values[1] ?? "0", 10);
          this._rectangle.width = Number.parseInt(values[2] ?? "0", 10);
          this._rectangle.height = Number.parseInt(values[3] ?? "0", 10);
          break;
        case "sourceRegion":
          if (this._sourceRegion == null) {
            this._sourceRegion = new FlashRectangle();
          }
          this._sourceRegion.x = Number.parseInt(values[0] ?? "0", 10);
          this._sourceRegion.y = Number.parseInt(values[1] ?? "0", 10);
          this._sourceRegion.width = Number.parseInt(values[2] ?? "0", 10);
          this._sourceRegion.height = Number.parseInt(values[3] ?? "0", 10);
          break;
        case "spriteSourceSize":
          if (this._spriteSourceSize == null) {
            this._spriteSourceSize = new FlashRectangle();
          }
          this._spriteSourceSize.x = Number.parseInt(values[0] ?? "0", 10);
          this._spriteSourceSize.y = Number.parseInt(values[1] ?? "0", 10);
          this._spriteSourceSize.width = Number.parseInt(values[2] ?? "0", 10);
          this._spriteSourceSize.height = Number.parseInt(values[3] ?? "0", 10);
          break;
        case "sourceSize":
          if (this._sourceSize == null) {
            this._sourceSize = new FlashPoint();
          }
          this._sourceSize.x = Number.parseInt(values[0] ?? "0", 10);
          this._sourceSize.y = Number.parseInt(values[1] ?? "0", 10);
          break;
        case "flipH":
          this._flipH = param.value === "1" || param.value === "true";
          break;
        case "flipV":
          this._flipV = param.value === "1" || param.value === "true";
          break;
      }
    }
  }
  applySourceRegion() {
    if (this._bitmap_ == null || this._sourceRegion == null || this._sourceRegionApplied) return;
    let bitmap_ = this._bitmap_;
    let sourceRegion = this._sourceRegion.clone();
    let spriteSourceSize = this._spriteSourceSize?.clone() ?? new FlashRectangle();
    let width = Math.max(1, Math.trunc(this._sourceSize?.x ?? this._rectangle?.width ?? sourceRegion.width));
    let height = Math.max(1, Math.trunc(this._sourceSize?.y ?? this._rectangle?.height ?? sourceRegion.height));
    let bitmapData = new BitmapData(width, height, true, 16777215);
    let flashPoint = new FlashPoint(Math.trunc(spriteSourceSize.x), Math.trunc(spriteSourceSize.y));
    if (this._sourceTexture == null) {
      this._sourceTexture = bitmap_.texture;
      this._ownsSourceTexture = false;
    }
    bitmapData.copyPixels(bitmap_, sourceRegion, flashPoint, null, null, true);
    BitmapDataAsset._allocatedBitmapBytes += bitmapData.width * bitmapData.height * 4;
    this._bitmap_ = bitmapData;
    this._rectangle = new FlashRectangle(0, 0, width, height);
    this._ownsBitmap = true;
    this._sourceRegionApplied = true;
  }
  releaseTextures() {
    if (this._nativeTexture != null && this._nativeTexture !== this._sourceTexture) {
      this._nativeTexture.destroy(false);
    }
    if (this._sourceTexture != null && this._ownsSourceTexture) {
      this._sourceTexture.destroy(true);
    }
    if (this._objectUrl != null && typeof URL < "u") {
      URL.revokeObjectURL(this._objectUrl);
    }
    this._nativeTexture = null;
    this._sourceTexture = null;
    this._objectUrl = null;
    this._ownsSourceTexture = false;
  }
  normalizeParamsDesc(paramsDesc) {
    if (paramsDesc == null) return [];
    if (typeof paramsDesc == "object" && "toArray" in paramsDesc && typeof paramsDesc.toArray == "function") {
      let result = [];
      for (let node of paramsDesc.toArray())
        if (typeof node != "string") {
          result.push({ key: String(node.attribute("key")), value: String(node.attribute("value")) });
        }
      return result;
    }
    return typeof paramsDesc == "object"
      ? Object.entries(paramsDesc)
          .filter(([, value]) => value != null)
          .map(([key, value]) => ({ key, value: String(value) }))
      : [];
  }
  resolveSourceTexture() {
    if (this._sourceTexture != null) return this._sourceTexture;
    if (this._unknown instanceof BitmapDataAsset) return this._unknown.nativeTexture;
    if (this._unknown instanceof ByteArray && this.hasImageMimeType())
      return this.createTextureFromBytes(this._unknown);
    if (this._unknown instanceof BitmapData) return this.attachBitmapHitMask(this._unknown.texture, this._unknown);
    if (this._unknown instanceof Bitmap) {
      let bitmapData = this._unknown.bitmapData;
      return bitmapData != null ? this.attachBitmapHitMask(bitmapData.texture, bitmapData) : null;
    }
    return null;
  }
  hasImageMimeType() {
    let mimeType = this._declaration?.mimeType ?? "";
    return mimeType === "image/png" || mimeType === "image/jpeg" || mimeType === "image/gif";
  }
  createTextureFromBytes(bytes) {
    if (typeof Blob > "u" || typeof URL > "u") return null;
    let mimeType = this._declaration?.mimeType ?? "image/png";
    let data = bytes.toUint8Array();
    let decoded = mimeType === "image/png" ? this.decodePngTexture(data) : null;
    let texture = decoded?.texture ?? this.createTextureFromObjectUrl(data, mimeType);
    if (texture == null) return null;
    let source = texture.source;
    if (source._alphaHitMaskProvider == null) {
      if (decoded?.alphaHitMaskFactory != null) {
        source._alphaHitMaskProvider = decoded.alphaHitMaskFactory;
      } else {
        if (mimeType === "image/png") {
          source._alphaHitMaskProvider = () => decodePngAlphaHitMask(data);
        }
      }
    }
    this._sourceTexture = texture;
    this._objectUrl = decoded == null ? this._objectUrl : null;
    this._ownsSourceTexture = true;
    return this._sourceTexture;
  }
  decodePngTexture(bytes) {
    try {
      let png = decodePng(bytes);
      let normalized = normalizeDecodedPngPixels({
        channels: png.channels,
        data: png.data,
        depth: png.depth,
        height: png.height,
        palette: png.palette,
        transparency: png.transparency,
        width: png.width,
      });
      let rgba = convertChannelsToRgba(normalized.data, normalized.channels, png.width, png.height);
      if (rgba == null) return null;
      let premultipliedTexture = createPremultipliedTexture(png.width, png.height, rgba);
      let source = premultipliedTexture.source;
      source.habboOpaqueMapFactory = () =>
        source.resource instanceof Uint8Array ? buildAlphaHitMaskFromRgba(source.resource, 255) : null;
      return {
        texture: premultipliedTexture,
        alphaHitMaskFactory: __name(
          () => (source.resource instanceof Uint8Array ? buildAlphaHitMaskFromRgba(source.resource) : null),
          "alphaHitMaskFactory",
        ),
      };
    } catch {
      return null;
    }
  }
  createTextureFromObjectUrl(bytes, type) {
    let objectURL = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
    let textureFromImageUrl = createTextureFromImageUrl(objectURL);
    return textureFromImageUrl == null
      ? (URL.revokeObjectURL(objectURL), null)
      : ((this._objectUrl = objectURL), textureFromImageUrl);
  }
  attachBitmapHitMask(texture, bitmap) {
    let source = texture.source;
    if (source._alphaHitMaskProvider == null) {
      source._alphaHitMaskProvider = () => bitmap.createAlphaHitMask();
      source.habboOpaqueMapFactory = () => bitmap.createOpaqueMaskIfUnchanged();
    }
    return texture;
  }
};
