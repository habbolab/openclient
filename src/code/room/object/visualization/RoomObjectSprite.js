var RoomObjectSprite = class RoomObjectSprite {
  static {
    __name(this, "RoomObjectSprite");
  }
  static _nextInstanceId = 0;
  static toInt(e) {
    return e | 0;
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
  set asset(e) {
    if (e !== this._asset) {
      this._asset = e;
      this._width = RoomObjectSprite.toInt(e?.width ?? this._nativeTexture?.width ?? 0);
      this._height = RoomObjectSprite.toInt(e?.height ?? this._nativeTexture?.height ?? 0);
      this._updateId++;
    }
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  set nativeTexture(e) {
    if (e !== this._nativeTexture) {
      if (this._nativeTexture != null) {
        removeDestroyCallback(this._nativeTexture, this.onNativeTextureDestroyed);
      }
      this._nativeTexture = e;
      if (this._asset == null) {
        this._width = RoomObjectSprite.toInt(e?.width ?? 0);
        this._height = RoomObjectSprite.toInt(e?.height ?? 0);
      }
      this._updateId++;
      if (e != null) {
        addDestroyCallback(e, this.onNativeTextureDestroyed);
      }
    }
  }
  get assetName() {
    return this._assetName;
  }
  set assetName(e) {
    if (e !== this._assetName) {
      this._assetName = e;
      this._updateId++;
    }
  }
  get libraryAssetName() {
    return this._libraryAssetName;
  }
  set libraryAssetName(e) {
    this._libraryAssetName = e;
  }
  get assetPosture() {
    return this._assetPosture;
  }
  set assetPosture(e) {
    this._assetPosture = e;
  }
  get assetGesture() {
    return this._assetGesture;
  }
  set assetGesture(e) {
    this._assetGesture = e;
  }
  get visible() {
    return this._visible;
  }
  set visible(e) {
    if (e !== this._visible) {
      this._visible = e;
      this._updateId++;
    }
  }
  get tag() {
    return this._tag;
  }
  set tag(e) {
    if (e !== this._tag) {
      this._tag = e;
      this._updateId++;
    }
  }
  get alpha() {
    return this._alpha;
  }
  set alpha(e) {
    let t = e & 255;
    if (t !== this._alpha) {
      this._alpha = t;
      this._updateId++;
    }
  }
  get color() {
    return this._color;
  }
  set color(e) {
    let t = e & 16777215;
    if (t !== this._color) {
      this._color = t;
      this._updateId++;
    }
  }
  get blendMode() {
    return this._blendMode;
  }
  set blendMode(e) {
    if (e !== this._blendMode) {
      this._blendMode = e;
      this._updateId++;
    }
  }
  get filters() {
    return this._filters;
  }
  set filters(e) {
    if (e !== this._filters) {
      this._filters = e;
      this._updateId++;
    }
  }
  get flipH() {
    return this._flipH;
  }
  set flipH(e) {
    if (e !== this._flipH) {
      this._flipH = e;
      this._updateId++;
    }
  }
  get flipV() {
    return this._flipV;
  }
  set flipV(e) {
    if (e !== this._flipV) {
      this._flipV = e;
      this._updateId++;
    }
  }
  get renderScale() {
    return this._renderScale;
  }
  set renderScale(e) {
    if (e !== this._renderScale) {
      this._renderScale = e;
      this._updateId++;
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(e) {
    this._direction = RoomObjectSprite.toInt(e);
  }
  get offsetX() {
    return this._offsetX;
  }
  set offsetX(e) {
    let t = RoomObjectSprite.toInt(e);
    if (t !== this._offsetX) {
      this._offsetX = t;
      this._updateId++;
    }
  }
  get offsetY() {
    return this._offsetY;
  }
  set offsetY(e) {
    let t = RoomObjectSprite.toInt(e);
    if (t !== this._offsetY) {
      this._offsetY = t;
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
  set relativeDepth(e) {
    if (e !== this._relativeDepth) {
      this._relativeDepth = e;
      this._updateId++;
    }
  }
  get varyingDepth() {
    return this._varyingDepth;
  }
  set varyingDepth(e) {
    if (e !== this._varyingDepth) {
      this._varyingDepth = e;
      this._updateId++;
    }
  }
  get clickHandling() {
    return this._clickHandling;
  }
  set clickHandling(e) {
    if (e !== this._clickHandling) {
      this._clickHandling = e;
      this._updateId++;
    }
  }
  get skipMouseHandling() {
    return this._skipMouseHandling;
  }
  set skipMouseHandling(e) {
    if (this._skipMouseHandling !== e) {
      this._skipMouseHandling = e;
      this._updateId++;
    }
  }
  get updateId() {
    return this._updateId;
  }
  get spriteType() {
    return this._spriteType;
  }
  set spriteType(e) {
    this._spriteType = e;
  }
  get objectType() {
    return this._objectType;
  }
  set objectType(e) {
    this._objectType = e;
  }
  get alphaTolerance() {
    return this._alphaTolerance;
  }
  set alphaTolerance(e) {
    if (e !== this._alphaTolerance) {
      this._alphaTolerance = e;
      this._updateId++;
    }
  }
  get planeId() {
    return this._planeId;
  }
  set planeId(e) {
    this._planeId = RoomObjectSprite.toInt(e);
  }
  dispose() {
    this._asset = null;
    this.nativeTexture = null;
    this._width = 0;
    this._height = 0;
    this._filters = null;
  }
};
