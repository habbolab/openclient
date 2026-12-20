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
  static [Symbol.hasInstance](e) {
    return typeof e == "object" && e !== null && e[bitmapDataAssetMarker] === true;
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
    let e = this.resolveSourceTexture();
    if (e == null) {
      if (this._bitmap_ == null) {
        this.prepareLazyContent();
      }
      e = this._bitmap_ != null ? this.attachBitmapHitMask(this._bitmap_.texture, this._bitmap_) : null;
    }
    if (e == null) return null;
    if (this._sourceRegion == null) {
      this._nativeTexture = e;
      return this._nativeTexture;
    }
    let t = e.frame.constructor;
    let r = e.constructor;
    let a = new t(
      Math.trunc(this._sourceRegion.x),
      Math.trunc(this._sourceRegion.y),
      Math.trunc(this._sourceRegion.width),
      Math.trunc(this._sourceRegion.height),
    );
    let s = Math.max(1, Math.trunc(this._sourceSize?.x ?? this._rectangle?.width ?? this._sourceRegion.width));
    let o = Math.max(1, Math.trunc(this._sourceSize?.y ?? this._rectangle?.height ?? this._sourceRegion.height));
    let d = new t(0, 0, s, o);
    let c =
      this._spriteSourceSize != null
        ? new t(
            Math.trunc(this._spriteSourceSize.x),
            Math.trunc(this._spriteSourceSize.y),
            Math.trunc(a.width),
            Math.trunc(a.height),
          )
        : void 0;
    this._nativeTexture = new r({ source: e.source, frame: a, orig: d, trim: c });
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
  setTextureContent(e, t) {
    this.releaseTextures();
    this._unknown = null;
    this._bitmap_ = null;
    this._lazyBitmapFactory = t?.bitmapFactory ?? null;
    this._sourceTexture = e;
    this._nativeTexture = e;
    this._ownsSourceTexture = t?.ownsTexture ?? false;
    this._sourceRegionApplied = false;
    let alphaHitMaskFactory = t?.alphaHitMaskFactory ?? null;
    if (alphaHitMaskFactory != null) {
      let source = e.source;
      if (source._alphaHitMaskProvider == null) {
        source._alphaHitMaskProvider = alphaHitMaskFactory;
      }
    }
  }
  prepareLazyContent() {
    if (this._bitmap_ == null && this._lazyBitmapFactory != null) {
      let e = this._lazyBitmapFactory();
      this._lazyBitmapFactory = null;
      if (e != null) {
        this._bitmap_ = e;
        this._ownsBitmap = true;
        BitmapDataAsset._allocatedBitmapBytes += this._bitmap_.width * this._bitmap_.height * 4;
        return;
      }
    }
    if (this._unknown != null) {
      if (typeof this._unknown == "function") {
        let e = new this._unknown();
        if (
          e instanceof Bitmap &&
          (BitmapDataAsset._cloneClassBitmapData
            ? ((this._bitmap_ = e.bitmapData?.clone() ?? null), e.bitmapData?.dispose())
            : ((this._bitmap_ = e.bitmapData), (e.bitmapData = null)),
          this._bitmap_ != null)
        ) {
          this._ownsBitmap = true;
          BitmapDataAsset._allocatedBitmapBytes += this._bitmap_.width * this._bitmap_.height * 4;
          this._unknown = null;
          return;
        }
        if (e instanceof BitmapData) {
          this._bitmap_ = e;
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
  setParamsDesc(e) {
    this.releaseTextures();
    this._sourceRegionApplied = false;
    for (let t of this.normalizeParamsDesc(e)) {
      let r = t.value.split(",");
      switch (t.key) {
        case "offset":
          this.offset.x = Number.parseInt(r[0] ?? "0", 10);
          this.offset.y = Number.parseInt(r[1] ?? "0", 10);
          break;
        case "region":
          if (this._rectangle == null) {
            this._rectangle = new FlashRectangle();
          }
          this._rectangle.x = Number.parseInt(r[0] ?? "0", 10);
          this._rectangle.y = Number.parseInt(r[1] ?? "0", 10);
          this._rectangle.width = Number.parseInt(r[2] ?? "0", 10);
          this._rectangle.height = Number.parseInt(r[3] ?? "0", 10);
          break;
        case "sourceRegion":
          if (this._sourceRegion == null) {
            this._sourceRegion = new FlashRectangle();
          }
          this._sourceRegion.x = Number.parseInt(r[0] ?? "0", 10);
          this._sourceRegion.y = Number.parseInt(r[1] ?? "0", 10);
          this._sourceRegion.width = Number.parseInt(r[2] ?? "0", 10);
          this._sourceRegion.height = Number.parseInt(r[3] ?? "0", 10);
          break;
        case "spriteSourceSize":
          if (this._spriteSourceSize == null) {
            this._spriteSourceSize = new FlashRectangle();
          }
          this._spriteSourceSize.x = Number.parseInt(r[0] ?? "0", 10);
          this._spriteSourceSize.y = Number.parseInt(r[1] ?? "0", 10);
          this._spriteSourceSize.width = Number.parseInt(r[2] ?? "0", 10);
          this._spriteSourceSize.height = Number.parseInt(r[3] ?? "0", 10);
          break;
        case "sourceSize":
          if (this._sourceSize == null) {
            this._sourceSize = new FlashPoint();
          }
          this._sourceSize.x = Number.parseInt(r[0] ?? "0", 10);
          this._sourceSize.y = Number.parseInt(r[1] ?? "0", 10);
          break;
        case "flipH":
          this._flipH = t.value === "1" || t.value === "true";
          break;
        case "flipV":
          this._flipV = t.value === "1" || t.value === "true";
          break;
      }
    }
  }
  applySourceRegion() {
    if (this._bitmap_ == null || this._sourceRegion == null || this._sourceRegionApplied) return;
    let bitmap_ = this._bitmap_;
    let t = this._sourceRegion.clone();
    let r = this._spriteSourceSize?.clone() ?? new FlashRectangle();
    let a = Math.max(1, Math.trunc(this._sourceSize?.x ?? this._rectangle?.width ?? t.width));
    let s = Math.max(1, Math.trunc(this._sourceSize?.y ?? this._rectangle?.height ?? t.height));
    let bitmapData = new BitmapData(a, s, true, 16777215);
    let flashPoint = new FlashPoint(Math.trunc(r.x), Math.trunc(r.y));
    if (this._sourceTexture == null) {
      this._sourceTexture = bitmap_.texture;
      this._ownsSourceTexture = false;
    }
    bitmapData.copyPixels(bitmap_, t, flashPoint, null, null, true);
    BitmapDataAsset._allocatedBitmapBytes += bitmapData.width * bitmapData.height * 4;
    this._bitmap_ = bitmapData;
    this._rectangle = new FlashRectangle(0, 0, a, s);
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
  normalizeParamsDesc(e) {
    if (e == null) return [];
    if (typeof e == "object" && "toArray" in e && typeof e.toArray == "function") {
      let t = [];
      for (let r of e.toArray())
        if (typeof r != "string") {
          t.push({ key: String(r.attribute("key")), value: String(r.attribute("value")) });
        }
      return t;
    }
    return typeof e == "object"
      ? Object.entries(e)
          .filter(([, t]) => t != null)
          .map(([t, r]) => ({ key: t, value: String(r) }))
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
  createTextureFromBytes(e) {
    if (typeof Blob > "u" || typeof URL > "u") return null;
    let mimeType = this._declaration?.mimeType ?? "image/png";
    let r = e.toUint8Array();
    let a = mimeType === "image/png" ? this.decodePngTexture(r) : null;
    let texture = a?.texture ?? this.createTextureFromObjectUrl(r, mimeType);
    if (texture == null) return null;
    let source = texture.source;
    if (source._alphaHitMaskProvider == null) {
      if (a?.alphaHitMaskFactory != null) {
        source._alphaHitMaskProvider = a.alphaHitMaskFactory;
      } else {
        if (mimeType === "image/png") {
          source._alphaHitMaskProvider = () => decodePngAlphaHitMask(r);
        }
      }
    }
    this._sourceTexture = texture;
    this._objectUrl = a == null ? this._objectUrl : null;
    this._ownsSourceTexture = true;
    return this._sourceTexture;
  }
  decodePngTexture(e) {
    try {
      let t = decodePng(e);
      let r = normalizeDecodedPngPixels({
        channels: t.channels,
        data: t.data,
        depth: t.depth,
        height: t.height,
        palette: t.palette,
        transparency: t.transparency,
        width: t.width,
      });
      let a = convertChannelsToRgba(r.data, r.channels, t.width, t.height);
      if (a == null) return null;
      let premultipliedTexture = createPremultipliedTexture(t.width, t.height, a);
      let source = premultipliedTexture.source;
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
  createTextureFromObjectUrl(e, type) {
    let objectURL = URL.createObjectURL(new Blob([new Uint8Array(e)], { type }));
    let textureFromImageUrl = createTextureFromImageUrl(objectURL);
    return textureFromImageUrl == null
      ? (URL.revokeObjectURL(objectURL), null)
      : ((this._objectUrl = objectURL), textureFromImageUrl);
  }
  attachBitmapHitMask(e, t) {
    let source = e.source;
    if (source._alphaHitMaskProvider == null) {
      source._alphaHitMaskProvider = () => t.createAlphaHitMask();
    }
    return e;
  }
};
