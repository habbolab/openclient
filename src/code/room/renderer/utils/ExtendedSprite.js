var ExtendedSpriteList = class {
  static {
    __name(this, "ExtendedSpriteList");
  }
  first = null;
  last = null;
  clear = __name(() => {
    for (; this.first != null;) this.first.nativeTexture = null;
  }, "clear");
};
var ExtendedSprite = class ExtendedSprite extends Bitmap {
  static {
    __name(this, "ExtendedSprite");
  }
  static _textureUserLists = new WeakMap();
  spriteInstanceId = -1;
  _deferredX = Number.NaN;
  _deferredY = Number.NaN;
  _deferredAlpha = -1;
  applyDeferredState() {
    if (!(this._deferredAlpha < 0)) {
      this.pixiObject.position.set(this._deferredX, this._deferredY);
      this.pixiObject.alpha = this._deferredAlpha / 255;
      this._deferredAlpha = -1;
    }
  }
  _spriteAlphaTolerance = 128;
  _tag = "";
  _identifier = "";
  _clickHandling = false;
  _skipMouseHandling = false;
  _varyingDepth = false;
  _bitmapData = null;
  _nativeTexture = null;
  mipmappedCanvasTexture = null;
  _previousTextureUser = null;
  _nextTextureUser = null;
  _textureUserList = null;
  _tintColor = 16777215;
  _spriteRoomColor = 16777215;
  _width = 0;
  _height = 0;
  _updateID1 = -1;
  _updateID2 = -1;
  _offsetRefX = 0;
  _offsetRefY = 0;
  get alphaTolerance() {
    return this._spriteAlphaTolerance;
  }
  set alphaTolerance(spriteAlphaTolerance) {
    this._spriteAlphaTolerance = spriteAlphaTolerance;
  }
  get tag() {
    return this._tag;
  }
  set tag(tag) {
    this._tag = tag;
  }
  get identifier() {
    return this._identifier;
  }
  set identifier(identifier) {
    this._identifier = identifier;
  }
  get varyingDepth() {
    return this._varyingDepth;
  }
  set varyingDepth(varyingDepth) {
    this._varyingDepth = varyingDepth;
  }
  get clickHandling() {
    return this._clickHandling;
  }
  set clickHandling(clickHandling) {
    this._clickHandling = clickHandling;
  }
  get skipMouseHandling() {
    return this._skipMouseHandling;
  }
  set skipMouseHandling(skipMouseHandling) {
    this._skipMouseHandling = skipMouseHandling;
  }
  get offsetRefX() {
    return this._offsetRefX;
  }
  set offsetRefX(offsetRefX) {
    this._offsetRefX = offsetRefX;
  }
  get offsetRefY() {
    return this._offsetRefY;
  }
  set offsetRefY(offsetRefY) {
    this._offsetRefY = offsetRefY;
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  set nativeTexture(nativeTexture) {
    if (nativeTexture !== this._nativeTexture) {
      if (this._nativeTexture != null && this._textureUserList != null) {
        this.removeFromTextureUsers(this._nativeTexture, this._textureUserList);
      }
      if (nativeTexture?.destroyed) {
        nativeTexture = null;
      }
      this._nativeTexture = nativeTexture;
      if (nativeTexture != null) {
        this._width = Math.max(0, Math.round(nativeTexture.orig?.width ?? nativeTexture.width));
        this._height = Math.max(0, Math.round(nativeTexture.orig?.height ?? nativeTexture.height));
        this.addToTextureUsers(nativeTexture);
      } else {
        if (this.bitmapData == null) {
          this._width = 0;
          this._height = 0;
          this.resetUpdateIds();
        }
      }
      this.syncSpriteTexture();
    }
  }
  addToTextureUsers(texture) {
    let textureUserList = ExtendedSprite._textureUserLists.get(texture);
    if (textureUserList == null) {
      textureUserList = new ExtendedSpriteList();
      ExtendedSprite._textureUserLists.set(texture, textureUserList);
      addDestroyCallback(texture, textureUserList.clear);
    }
    this._textureUserList = textureUserList;
    this._previousTextureUser = textureUserList.last;
    if (textureUserList.last != null) {
      textureUserList.last._nextTextureUser = this;
    } else {
      textureUserList.first = this;
    }
    textureUserList.last = this;
  }
  removeFromTextureUsers(texture, textureUserList) {
    if (this._previousTextureUser != null) {
      this._previousTextureUser._nextTextureUser = this._nextTextureUser;
    } else {
      textureUserList.first = this._nextTextureUser;
    }
    if (this._nextTextureUser != null) {
      this._nextTextureUser._previousTextureUser = this._previousTextureUser;
    } else {
      textureUserList.last = this._previousTextureUser;
    }
    this._previousTextureUser = this._nextTextureUser = null;
    this._textureUserList = null;
    if (textureUserList.first == null) {
      removeDestroyCallback(texture, textureUserList.clear);
      ExtendedSprite._textureUserLists.delete(texture);
    }
  }
  get tintColor() {
    return this._tintColor;
  }
  set tintColor(tintColor) {
    let maskedColor = tintColor & 16777215;
    if (maskedColor !== this._tintColor) {
      this._tintColor = maskedColor;
      this.applySpriteTint();
    }
  }
  set roomColor(spriteRoomColor) {
    if (spriteRoomColor !== this._spriteRoomColor) {
      this._spriteRoomColor = spriteRoomColor;
      this.applySpriteTint();
    }
  }
  set bitmapData(bitmapData) {
    if (bitmapData !== super.bitmapData) {
      if (this.mipmappedCanvasTexture) {
        this.releaseCanvasTexture();
      }
      if (this._bitmapData != null) {
        this._bitmapData.dispose();
        this._bitmapData = null;
      }
      if (bitmapData != null) {
        this._width = bitmapData.width;
        this._height = bitmapData.height;
        let extendedBitmapData = bitmapData instanceof ExtendedBitmapData ? bitmapData : null;
        if (extendedBitmapData != null) {
          extendedBitmapData.addReference();
          this._bitmapData = extendedBitmapData;
        }
      } else {
        this._width = 0;
        this._height = 0;
        this.resetUpdateIds();
      }
      super.bitmapData = bitmapData;
      if (this._nativeTexture != null) {
        this.syncSpriteTexture();
      }
    }
  }
  get bitmapData() {
    return super.bitmapData;
  }
  set useAvatarProxy(rounded) {
    if (rounded === (this.mipmappedCanvasTexture != null)) return;
    if (!rounded) {
      this.releaseCanvasTexture();
      return;
    }
    let bitmapData = this.bitmapData;
    if (!bitmapData || bitmapData.disposed) return;
    let syncedSurfaceCanvas = bitmapData.getSyncedSurfaceCanvas();
    if (!syncedSurfaceCanvas) return;
    let canvasTexture = createCanvasTexture(syncedSurfaceCanvas);
    canvasTexture.source.autoGenerateMipmaps = true;
    canvasTexture.source.style.scaleMode = "nearest";
    canvasTexture.source.style.mipmapFilter = "linear";
    canvasTexture.source.style.update();
    this.mipmappedCanvasTexture = canvasTexture;
    let texture = bitmapData.texture;
    texture.source.on("update", canvasTexture.source.update, canvasTexture.source);
    texture.once("destroy", this.releaseCanvasTexture, this);
    this.syncSpriteTexture();
  }
  releaseCanvasTexture(precision = this.bitmapData?.texture) {
    let charCode = this.mipmappedCanvasTexture;
    if (charCode) {
      if (precision != null) {
        if (precision.source != null) {
          precision.source.off("update", charCode.source.update, charCode.source);
        }
        precision.off("destroy", this.releaseCanvasTexture, this);
      }
      this.mipmappedCanvasTexture = null;
      this.syncSpriteTexture();
      charCode.destroy(true);
    }
  }
  dispose() {
    if (this._bitmapData != null) {
      this._bitmapData.dispose();
      this._bitmapData = null;
    }
    this.nativeTexture = null;
    this.bitmapData = null;
  }
  resetUpdateIds() {
    this._updateID1 = -1;
    this._updateID2 = -1;
  }
  isUpToDate(instanceId, updateId, x, y) {
    let position = this.pixiObject.position;
    return this._updateID1 === instanceId && this._updateID2 === updateId && position.x === x && position.y === y;
  }
  needsUpdate(updateID1, updateID2) {
    return updateID1 !== this._updateID1 || updateID2 !== this._updateID2
      ? ((this._updateID1 = updateID1), (this._updateID2 = updateID2), true)
      : this._bitmapData?.disposed === true;
  }
  hitTestPoint(x, y, pixelPerfect = false) {
    return this.hitTest(x, y, true);
  }
  hitTestWithTolerance(x, y, tolerance) {
    if (tolerance === 0) return this.hitTest(x, y, true);
    if (this.hitTest(x, y, true)) return true;
    let scaledWidth = this._width * this.scaleX;
    let scaledHeight = this._height * this.scaleY;
    let minX = Math.ceil(Math.max(x - tolerance, Math.min(scaledWidth, 0)));
    let minY = Math.ceil(Math.max(y - tolerance, Math.min(scaledHeight, 0)));
    let maxX = Math.floor(Math.min(x + tolerance, Math.max(scaledWidth, 0)));
    let maxY = Math.floor(Math.min(y + tolerance, Math.max(scaledHeight, 0)));
    for (let i = minY; i <= maxY; i++) for (let j = minX; j <= maxX; j++) if (this.hitTest(j, i, true)) return true;
    return false;
  }
  hitTest(x, y, pixelPerfect = true) {
    if (this._nativeTexture != null) return this.hitTestNativeTexture(x, y, pixelPerfect);
    if (this._spriteAlphaTolerance > 255 || this.bitmapData == null)
      return this.hitTestNativeTexture(x, y, pixelPerfect);
    x = Math.trunc(x / Math.abs(this.scaleX));
    y = Math.trunc(y / Math.abs(this.scaleY));
    if (x < 0 || y < 0 || x >= this._width || y >= this._height) return false;
    try {
      return (this.bitmapData.getPixel32(x, y) >> 24) >>> 0 > this._spriteAlphaTolerance;
    } catch {
      return false;
    }
  }
  hitTestNativeTexture(x, y, pixelPerfect) {
    let nativeTexture = this._nativeTexture;
    if (nativeTexture == null || this._spriteAlphaTolerance > 255) return false;
    let pixiContainer = this.getPixiContainer();
    let source = nativeTexture.source;
    let texture = nativeTexture;
    if (source == null) return false;
    x = Math.trunc(x / Math.abs(pixiContainer.scale.x));
    y = Math.trunc(y / Math.abs(pixiContainer.scale.y));
    let pixelX = x;
    let pixelY = y;
    if (pixiContainer.scale.x < 0) {
      if (x < -this._width || x >= 0) return false;
      pixelX = -x - 1;
    } else if (x < 0 || x >= this._width) return false;
    if (pixiContainer.scale.y < 0) {
      if (y < -this._height || y >= 0) return false;
      pixelY = -y - 1;
    } else if (y < 0 || y >= this._height) return false;
    if (this._spriteAlphaTolerance < 0)
      return nativeTexture.trim != null
        ? pixelX >= nativeTexture.trim.x &&
            pixelY >= nativeTexture.trim.y &&
            pixelX < nativeTexture.trim.x + nativeTexture.frame.width &&
            pixelY < nativeTexture.trim.y + nativeTexture.frame.height
        : true;
    if (!pixelPerfect && texture.hitMask == null && source.hitMask == null) return true;
    if (texture.hitMask == null && source.hitMask == null && !ExtendedSprite.resolveTextureHitMask(nativeTexture))
      return false;
    let hitMask = source.hitMask;
    if (hitMask != null) {
      if (
        nativeTexture.trim != null &&
        (pixelX < nativeTexture.trim.x ||
          pixelY < nativeTexture.trim.y ||
          pixelX >= nativeTexture.trim.x + nativeTexture.frame.width ||
          pixelY >= nativeTexture.trim.y + nativeTexture.frame.height)
      )
        return false;
      let frameX = nativeTexture.frame.x + (nativeTexture.trim != null ? pixelX - nativeTexture.trim.x : pixelX);
      let frameY = nativeTexture.frame.y + (nativeTexture.trim != null ? pixelY - nativeTexture.trim.y : pixelY);
      let resolution = source.resolution ?? 1;
      let sourceWidth = Math.max(1, Math.round((source.width ?? nativeTexture.width) * resolution));
      let sourceHeight = Math.max(1, Math.round((source.height ?? nativeTexture.height) * resolution));
      let maskX = Math.round(frameX * resolution);
      let maskY = Math.round(frameY * resolution);
      if (maskX < 0 || maskY < 0 || maskX >= sourceWidth || maskY >= sourceHeight) return false;
      let bitIndex = maskX + maskY * sourceWidth;
      let bitOffset = bitIndex % 32;
      let wordIndex = (bitIndex / 32) | 0;
      return (hitMask[wordIndex] & (1 << bitOffset)) !== 0;
    }
    let textureHitMask = texture.hitMask;
    if (textureHitMask == null) return false;
    let trimmedX = pixelX;
    let trimmedY = pixelY;
    if (nativeTexture.trim != null) {
      if (
        pixelX < nativeTexture.trim.x ||
        pixelY < nativeTexture.trim.y ||
        pixelX >= nativeTexture.trim.x + nativeTexture.frame.width ||
        pixelY >= nativeTexture.trim.y + nativeTexture.frame.height
      )
        return false;
      trimmedX -= nativeTexture.trim.x;
      trimmedY -= nativeTexture.trim.y;
    }
    let resolution = source.resolution ?? 1;
    let maskWidth = Math.max(1, Math.round(nativeTexture.frame.width * resolution));
    let maskHeight = Math.max(1, Math.round(nativeTexture.frame.height * resolution));
    let pixelMaskX = Math.round(trimmedX * resolution);
    let pixelMaskY = Math.round(trimmedY * resolution);
    if (pixelMaskX < 0 || pixelMaskY < 0 || pixelMaskX >= maskWidth || pixelMaskY >= maskHeight) return false;
    let pixelBitIndex = pixelMaskX + pixelMaskY * maskWidth;
    let pixelBitOffset = pixelBitIndex % 32;
    let pixelWordIndex = (pixelBitIndex / 32) | 0;
    return (textureHitMask[pixelWordIndex] & (1 << pixelBitOffset)) !== 0;
  }
  static resolveTextureHitMask(nativeTexture) {
    let source = nativeTexture.source;
    let texture = nativeTexture;
    if (source == null) return false;
    let alphaHitMaskProvider = source._alphaHitMaskProvider ?? null;
    if (alphaHitMaskProvider != null) {
      try {
        source.hitMask = alphaHitMaskProvider() ?? void 0;
      } catch {
        source.hitMask = void 0;
      }
      if (source.hitMask != null) return true;
    }
    let textureAlphaHitMaskProvider = texture._alphaHitMaskProvider ?? null;
    if (textureAlphaHitMaskProvider != null) {
      try {
        let hitMask = textureAlphaHitMaskProvider() ?? void 0;
        texture.hitMask = hitMask;
      } catch {
        texture.hitMask = void 0;
      }
      if (texture.hitMask != null) return true;
    }
    return false;
  }
  syncSpriteTexture() {
    let pixiContainer = this.getPixiContainer();
    if (this._nativeTexture != null) {
      pixiContainer.texture = this._nativeTexture;
      this.applyTextureScaleMode();
      this.applySpriteTint();
      return;
    }
    if (this.mipmappedCanvasTexture) {
      pixiContainer.texture = this.mipmappedCanvasTexture;
      this.applySpriteTint();
      return;
    }
    if (this.bitmapData != null && !this.bitmapData.disposed) {
      pixiContainer.texture = this.bitmapData.texture;
      this.applyTextureScaleMode();
      this.applySpriteTint();
      return;
    }
    let EMPTY = pixiContainer.texture?.constructor?.EMPTY ?? null;
    if (EMPTY != null) {
      pixiContainer.texture = EMPTY;
    }
  }
  applyTextureScaleMode() {
    setTextureScaleMode(this._nativeTexture ?? this.bitmapData?.texture ?? null, this.smoothing ? "linear" : "nearest");
  }
  applySpriteTint() {
    let pixiContainer = this.getPixiContainer();
    if (pixiContainer.tint !== void 0) {
      let tintColor = this._tintColor;
      let spriteRoomColor = this._spriteRoomColor;
      let combinedTint =
        spriteRoomColor === 16777215
          ? tintColor
          : (Math.round((((tintColor >> 16) & 255) * ((spriteRoomColor >> 16) & 255)) / 255) << 16) |
            (Math.round((((tintColor >> 8) & 255) * ((spriteRoomColor >> 8) & 255)) / 255) << 8) |
            Math.round(((tintColor & 255) * (spriteRoomColor & 255)) / 255);
      if (pixiContainer.tint !== combinedTint) {
        pixiContainer.tint = combinedTint;
      }
    }
  }
};
