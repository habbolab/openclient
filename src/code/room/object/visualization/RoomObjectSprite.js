var RoomObjectSprite = class RoomObjectSprite {
  static {
    __name(this, "RoomObjectSprite");
  }
  static _nextInstanceId = 0;
  static toInt(value) {
    return value | 0;
  }
  _asset = null;
  _nativeTexture = null;
  onNativeTextureDestroyed = __name(() => {
    this.nativeTexture = null;
  }, "onNativeTextureDestroyed");
  _assetName = "";
  _libraryAssetName = "";
  _assetPosture = "";
  _assetGesture = "";
  _visible = true;
  _tag = "";
  _alpha = 255;
  _color = 16777215;
  _blendMode = BlendMode.NORMAL;
  _filters = null;
  _flipH = false;
  _flipV = false;
  _renderScale = 1;
  _direction = 0;
  _offsetX = 0;
  _offsetY = 0;
  _width = 0;
  _height = 0;
  _relativeDepth = 0;
  _varyingDepth = false;
  _clickHandling = false;
  _skipMouseHandling = false;
  _spriteType = RoomObjectSpriteType.DEFAULT;
  _objectType = "";
  _alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
  _planeId = 0;
  _updateId = 0;
  instanceId = RoomObjectSprite._nextInstanceId++;
  get asset() {
    return this._asset;
  }
  set asset(asset) {
    if (asset !== this._asset) {
      this._asset = asset;
      this._width = RoomObjectSprite.toInt(asset?.width ?? this._nativeTexture?.width ?? 0);
      this._height = RoomObjectSprite.toInt(asset?.height ?? this._nativeTexture?.height ?? 0);
      this._updateId++;
    }
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  set nativeTexture(nativeTexture) {
    if (nativeTexture !== this._nativeTexture) {
      if (this._nativeTexture != null) {
        removeDestroyCallback(this._nativeTexture, this.onNativeTextureDestroyed);
      }
      this._nativeTexture = nativeTexture;
      if (this._asset == null) {
        this._width = RoomObjectSprite.toInt(nativeTexture?.width ?? 0);
        this._height = RoomObjectSprite.toInt(nativeTexture?.height ?? 0);
      }
      this._updateId++;
      if (nativeTexture != null) {
        addDestroyCallback(nativeTexture, this.onNativeTextureDestroyed);
      }
    }
  }
  get assetName() {
    return this._assetName;
  }
  set assetName(assetName) {
    if (assetName !== this._assetName) {
      this._assetName = assetName;
      this._updateId++;
    }
  }
  get libraryAssetName() {
    return this._libraryAssetName;
  }
  set libraryAssetName(libraryAssetName) {
    this._libraryAssetName = libraryAssetName;
  }
  get assetPosture() {
    return this._assetPosture;
  }
  set assetPosture(assetPosture) {
    this._assetPosture = assetPosture;
  }
  get assetGesture() {
    return this._assetGesture;
  }
  set assetGesture(assetGesture) {
    this._assetGesture = assetGesture;
  }
  get visible() {
    return this._visible;
  }
  set visible(visible) {
    if (visible !== this._visible) {
      this._visible = visible;
      this._updateId++;
    }
  }
  get tag() {
    return this._tag;
  }
  set tag(tag) {
    if (tag !== this._tag) {
      this._tag = tag;
      this._updateId++;
    }
  }
  get alpha() {
    return this._alpha;
  }
  set alpha(value) {
    let maskedAlpha = value & 255;
    if (maskedAlpha !== this._alpha) {
      this._alpha = maskedAlpha;
      this._updateId++;
    }
  }
  get color() {
    return this._color;
  }
  set color(value) {
    let maskedColor = value & 16777215;
    if (maskedColor !== this._color) {
      this._color = maskedColor;
      this._updateId++;
    }
  }
  get blendMode() {
    return this._blendMode;
  }
  set blendMode(blendMode) {
    if (blendMode !== this._blendMode) {
      this._blendMode = blendMode;
      this._updateId++;
    }
  }
  get filters() {
    return this._filters;
  }
  set filters(filters) {
    if (filters !== this._filters) {
      this._filters = filters;
      this._updateId++;
    }
  }
  get flipH() {
    return this._flipH;
  }
  set flipH(flipH) {
    if (flipH !== this._flipH) {
      this._flipH = flipH;
      this._updateId++;
    }
  }
  get flipV() {
    return this._flipV;
  }
  set flipV(flipV) {
    if (flipV !== this._flipV) {
      this._flipV = flipV;
      this._updateId++;
    }
  }
  get renderScale() {
    return this._renderScale;
  }
  set renderScale(renderScale) {
    if (renderScale !== this._renderScale) {
      this._renderScale = renderScale;
      this._updateId++;
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(value) {
    this._direction = RoomObjectSprite.toInt(value);
  }
  get offsetX() {
    return this._offsetX;
  }
  set offsetX(value) {
    let roundedOffset = RoomObjectSprite.toInt(value);
    if (roundedOffset !== this._offsetX) {
      this._offsetX = roundedOffset;
      this._updateId++;
    }
  }
  get offsetY() {
    return this._offsetY;
  }
  set offsetY(value) {
    let roundedOffset = RoomObjectSprite.toInt(value);
    if (roundedOffset !== this._offsetY) {
      this._offsetY = roundedOffset;
      this._updateId++;
    }
  }
  get width() {
    return Math.round(this._width * this._renderScale);
  }
  get height() {
    return Math.round(this._height * this._renderScale);
  }
  get relativeDepth() {
    return this._relativeDepth;
  }
  set relativeDepth(relativeDepth) {
    if (relativeDepth !== this._relativeDepth) {
      this._relativeDepth = relativeDepth;
      this._updateId++;
    }
  }
  get varyingDepth() {
    return this._varyingDepth;
  }
  set varyingDepth(varyingDepth) {
    if (varyingDepth !== this._varyingDepth) {
      this._varyingDepth = varyingDepth;
      this._updateId++;
    }
  }
  get clickHandling() {
    return this._clickHandling;
  }
  set clickHandling(clickHandling) {
    if (clickHandling !== this._clickHandling) {
      this._clickHandling = clickHandling;
      this._updateId++;
    }
  }
  get skipMouseHandling() {
    return this._skipMouseHandling;
  }
  set skipMouseHandling(skipMouseHandling) {
    if (this._skipMouseHandling !== skipMouseHandling) {
      this._skipMouseHandling = skipMouseHandling;
      this._updateId++;
    }
  }
  get updateId() {
    return this._updateId;
  }
  get spriteType() {
    return this._spriteType;
  }
  set spriteType(spriteType) {
    this._spriteType = spriteType;
  }
  get objectType() {
    return this._objectType;
  }
  set objectType(objectType) {
    this._objectType = objectType;
  }
  get alphaTolerance() {
    return this._alphaTolerance;
  }
  set alphaTolerance(alphaTolerance) {
    if (alphaTolerance !== this._alphaTolerance) {
      this._alphaTolerance = alphaTolerance;
      this._updateId++;
    }
  }
  get planeId() {
    return this._planeId;
  }
  set planeId(value) {
    this._planeId = RoomObjectSprite.toInt(value);
  }
  dispose() {
    this._asset = null;
    this.nativeTexture = null;
    this._width = 0;
    this._height = 0;
    this._filters = null;
  }
};
