var RoomSpriteCanvas = class RoomSpriteCanvas {
  constructor(container, t, r, a, s) {
    this.container = container;
    this._id = t;
    this.master = new FlashSprite();
    this.master.mouseEnabled = false;
    this.display = new FlashSprite();
    this.display.name = "canvas";
    this.display.mouseEnabled = false;
    this.master.addChild(this.display);
    this.scene = new FlashSprite();
    this.scene.name = "canvas_scene";
    this.scene.mouseEnabled = false;
    this.scene.mouseChildren = false;
    this.display.addChild(this.scene);
    this._zoomProxy = createSpriteDisplayObject(false);
    this._zoomProxy.name = "canvas_zoom_proxy";
    this._zoomProxy.mouseEnabled = false;
    this._zoomProxy.visible = false;
    this.display.addChild(this._zoomProxy);
    this.display.mouseEnabled = true;
    this.display.doubleClickEnabled = true;
    this._canvasGeometry = new RoomGeometry(
      s,
      new Vector3d(-135, 30, 0),
      new Vector3d(11, 11, 5),
      new Vector3d(-135, 0.5, 0),
    );
    this._bitmapDataCache = new BitmapDataCache(16, 32, 1);
    this._roomObjectCache = new RoomObjectCache(this.container?.roomObjectVariableAccurateZ ?? null);
    this.initialize(r, a);
  }
  static {
    __name(this, "RoomSpriteCanvas");
  }
  _spriteRoomColor = 16777215;
  static ZERO_POINT = new FlashPoint(0, 0);
  static SKIP_FRAME_COUNT_FOR_UPDATE_INTERVAL = 50;
  static UPDATE_INTERVAL_AVERAGE_PERIOD = 10;
  static SLOW_FRAME_UPDATE_INTERVAL = 24;
  static FAST_FRAME_UPDATE_INTERVAL = 18;
  static MAXIMUM_VALID_FRAME_UPDATE_INTERVAL = 1e3;
  static HIGHLIGHT_COLOR_MATRIX = [1, 0, 0, 0, 39, 0, 1, 0, 0, 152, 0, 0, 1, 0, 117];
  _canvasGeometry;
  master;
  display;
  scene;
  _mouseActiveObjects = new Map();
  _mouseLocation = new FlashPoint();
  _bitmapDataCache;
  _roomObjectCache;
  _sortableSprites = [];
  _spritePool = [];
  _eventCache = new Map();
  _bitmapSpriteKeys = new Set();
  _colorTransform = new ColorTransform();
  _zoomProxy;
  _fpsCounterField = null;
  _canvasMaskSprite = null;
  _mouseListener = null;
  _useMask = false;
  _fpsCounterEnabled = false;
  _pingMs = -1;
  _noSpriteVisibilityChecking = false;
  _scale = 1;
  _isFlipped = false;
  _id;
  _canvasWidth = 1;
  _canvasHeight = 1;
  _renderedWidth = 0;
  _renderedHeight = 0;
  _screenOffsetX = 0;
  _screenOffsetY = 0;
  _roomSpriteCanvasRenderTimestamp = -1;
  _mouseOldX = -1e7;
  _mouseOldY = -1e7;
  _mouseCheckCount = 0;
  _mouseSpriteWasHit = false;
  _eventId = 0;
  activeSpriteCount = 0;
  _spriteCount = 0;
  _skipObjectUpdate = false;
  _averageUpdateInterval = 0;
  _renderedFrameCount = 0;
  _updateIntervalSampleCount = 0;
  _updateIntervalSum = 0;
  _renderDurationSum = 0;
  _averageRenderDuration = 0;
  _lastRenderDuration = 0;
  _haltedInterval = 0;
  _runningSlow = false;
  _zoomProxyTexture = null;
  _zoomProxyActive = false;
  _hasBlendedSprites = false;
  _zoomProxyDirty = false;
  _highlightedObjectId = null;
  _previousHighlightedObjectId = null;
  _highlightAvatarOnly = false;
  _canvasHighlightFilter = null;
  _avatarHighlightFilter = null;
  get useMask() {
    return this._useMask;
  }
  set useMask(useMask) {
    this._useMask = useMask;
    this.ensureMaskSprite();
    if (this._canvasMaskSprite != null) {
      if (useMask) {
        if (this._canvasMaskSprite.parent !== this.master) {
          this.master.addChild(this._canvasMaskSprite);
        }
        this.display.mask = this._canvasMaskSprite;
        if (this._fpsCounterField?.parent === this.master) {
          this.master.removeChild(this._fpsCounterField);
        }
      } else {
        if (this._canvasMaskSprite.parent === this.master) {
          this.master.removeChild(this._canvasMaskSprite);
        }
        this.display.mask = null;
      }
    }
  }
  get width() {
    return this._canvasWidth * this._scale;
  }
  get height() {
    return this._canvasHeight * this._scale;
  }
  get screenOffsetX() {
    return this._screenOffsetX;
  }
  set screenOffsetX(screenOffsetX) {
    this._mouseLocation.x -= screenOffsetX - this._screenOffsetX;
    this._screenOffsetX = screenOffsetX;
  }
  get screenOffsetY() {
    return this._screenOffsetY;
  }
  set screenOffsetY(screenOffsetY) {
    this._mouseLocation.y -= screenOffsetY - this._screenOffsetY;
    this._screenOffsetY = screenOffsetY;
  }
  get displayObject() {
    return this.master;
  }
  get geometry() {
    return this._canvasGeometry;
  }
  get mouseListener() {
    return this._mouseListener;
  }
  set mouseListener(mouseListener) {
    this._mouseListener = mouseListener;
  }
  get fpsCounterEnabled() {
    return this._fpsCounterEnabled;
  }
  set fpsCounterEnabled(fpsCounterEnabled) {
    this._fpsCounterEnabled = fpsCounterEnabled;
    if (fpsCounterEnabled) {
      this.ensureFpsCounterField();
    } else {
      if (this._fpsCounterField != null) {
        this._fpsCounterField.text = "";
      }
    }
  }
  get pingMs() {
    return this._pingMs;
  }
  set pingMs(pingMs) {
    this._pingMs = pingMs;
  }
  get scale() {
    return this._scale;
  }
  get isFlipped() {
    return this._isFlipped;
  }
  get displayScale() {
    return this._isFlipped ? -this._scale : this._scale;
  }
  initialize(e, t) {
    this._canvasWidth = Math.max(1, e);
    this._canvasHeight = Math.max(1, t);
    this.ensureMaskSprite();
    this._zoomProxyDirty = true;
    this._canvasMaskSprite?.graphics.clear();
    this._canvasMaskSprite?.graphics.beginFill(0);
    this._canvasMaskSprite?.graphics.drawRect(0, 0, this._canvasWidth, this._canvasHeight);
    this.positionFpsCounterField();
  }
  dispose() {
    this.cleanSprites(0, true);
    this._bitmapDataCache.dispose();
    this._roomObjectCache.dispose();
    this._eventCache.clear();
    this._mouseActiveObjects.clear();
    this._bitmapSpriteKeys.clear();
    for (let e of this._spritePool) this.cleanSprite(e, true);
    for (
      this._spritePool.length = 0,
        this._canvasHighlightFilter?.destroy(),
        this._canvasHighlightFilter = null,
        this._avatarHighlightFilter?.destroy(),
        this._avatarHighlightFilter = null,
        this._spriteCount = 0,
        this.disposeZoomProxyTexture(),
        this._sortableSprites.length = 0,
        this._mouseListener = null,
        this.container = null,
        this._canvasGeometry.dispose(),
        this._fpsCounterField?.dispose(),
        this._fpsCounterField = null,
        this.display.mask = null;
      this.master.numChildren > 0;
    )
      this.master.removeChildAt(0);
    this._canvasMaskSprite?.getPixiContainer().destroy({ children: true, context: true });
    this._canvasMaskSprite = null;
  }
  roomObjectRemoved(e) {
    this._roomObjectCache.removeObjectCache(e);
    this._mouseActiveObjects.delete(e);
    if (e === this._highlightedObjectId) {
      this.setHighlightedObject(null, false);
    }
  }
  render(roomSpriteCanvasRenderTimestamp, t = false) {
    if (
      this.container == null ||
      (roomSpriteCanvasRenderTimestamp === -1 &&
        (roomSpriteCanvasRenderTimestamp = this._roomSpriteCanvasRenderTimestamp + 1),
      roomSpriteCanvasRenderTimestamp === this._roomSpriteCanvasRenderTimestamp)
    )
      return;
    let timer = getTimer();
    this._skipObjectUpdate = !this._skipObjectUpdate;
    if (this._bitmapDataCache.memUsage > this._bitmapDataCache.memLimit) {
      this._bitmapDataCache.compress();
    }
    if (this.updateZoomProxy()) {
      t = true;
    }
    if (
      this.display.x !== this._screenOffsetX ||
      this.display.y !== this._screenOffsetY ||
      this._canvasWidth !== this._renderedWidth ||
      this._canvasHeight !== this._renderedHeight
    ) {
      this.display.x = this._screenOffsetX;
      this.display.y = this._screenOffsetY;
      t = true;
    }
    let a = 0;
    let roomObjectCount = this.container.getRoomObjectCount();
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex = this.container.getRoomObjectWithIndex(i);
      if (roomObjectWithIndex == null) continue;
      let roomObjectIdWithIndex = this.container.getRoomObjectIdWithIndex(i);
      if (roomObjectIdWithIndex != null) {
        a += this.renderObject(roomObjectWithIndex, roomObjectIdWithIndex, roomSpriteCanvasRenderTimestamp, t, a);
      }
    }
    if (this._sortableSprites.length > 1) {
      this._sortableSprites.sort((d, c) => d.z - c.z);
      this._sortableSprites.reverse();
    }
    if (a < this._sortableSprites.length) {
      this._sortableSprites.splice(a);
    }
    let o = false;
    for (let i = 0; i < a; i++) {
      let c = this._sortableSprites[i];
      this.updateSprite(i, c);
      if (c.sprite != null && c.sprite.blendMode !== BlendMode.NORMAL) {
        o = true;
      }
    }
    this._previousHighlightedObjectId = this._highlightedObjectId;
    this.cleanSprites(a);
    if (o !== this._hasBlendedSprites) {
      this._hasBlendedSprites = o;
      this.updateZoomProxy();
    }
    this.renderZoomProxy(t || a > 0);
    this._lastRenderDuration = getTimer() - timer;
    this.calculateUpdateInterval(roomSpriteCanvasRenderTimestamp);
    this._roomSpriteCanvasRenderTimestamp = roomSpriteCanvasRenderTimestamp;
    this._renderedWidth = this._canvasWidth;
    this._renderedHeight = this._canvasHeight;
  }
  getSortableSpriteList() {
    return this._roomObjectCache.getSortableSpriteList();
  }
  getPlaneSortableSprites() {
    return this._roomObjectCache.getPlaneSortableSprites();
  }
  setScale(e, t = null, r = null, a = false) {
    this.setTransform(Math.abs(e), this._isFlipped, t, r);
  }
  setFlip(e, t = null, r = null) {
    this.setTransform(this._scale, e, t, r);
  }
  setTransform(scale, isFlipped, r, a) {
    if (this.master == null || this.display == null) return;
    let s = r ?? new FlashPoint(this._canvasWidth / 2, this._canvasHeight / 2);
    let o = a ?? s;
    let flashPoint = new FlashPoint(
      (s.x - this._screenOffsetX) / this.displayScale,
      (s.y - this._screenOffsetY) / this.displayScale,
    );
    this._scale = scale;
    this._isFlipped = isFlipped;
    this.screenOffsetX = o.x - flashPoint.x * this.displayScale;
    this.screenOffsetY = o.y - flashPoint.y * this.displayScale;
    this._zoomProxyDirty = true;
  }
  _re7e27d9e78529a(e = 0, t = false, r) {
    if (t) return this._r43ec2d10d17a92(e, true, r);
    let noSpriteVisibilityChecking = this._noSpriteVisibilityChecking;
    this._noSpriteVisibilityChecking = true;
    let scale = this._scale;
    let screenOffsetX = this._screenOffsetX;
    let screenOffsetY = this._screenOffsetY;
    let quality = this.display.stage?.quality ?? null;
    try {
      this.setScale(1);
      this._screenOffsetX = 0;
      this._screenOffsetY = 0;
      this._zoomProxyDirty = true;
      if (this.display.stage != null) {
        this.display.stage.quality = StageQuality.LOW;
      }
      this.render(-1, true);
      return this._r43ec2d10d17a92(e, false, r);
    } finally {
      this._noSpriteVisibilityChecking = noSpriteVisibilityChecking;
      this.setScale(scale);
      this._screenOffsetX = screenOffsetX;
      this._screenOffsetY = screenOffsetY;
      this._zoomProxyDirty = true;
      if (this.display.stage != null && quality != null) {
        this.display.stage.quality = quality;
      }
    }
  }
  _r43ec2d10d17a92(e, t, r) {
    let map = new Map();
    let s = [];
    let o = [];
    let d = [];
    let map2 = new Map();
    let f = null;
    let l = false;
    try {
      for (let i = 0; i < this.activeSpriteCount; i++) {
        let sprite = this.getSprite(i);
        let sprite2 = this._sortableSprites[i]?.sprite;
        if (!sprite?.visible || sprite2 == null) continue;
        let C = map.get(sprite.identifier);
        if (r && !C) {
          let roomObject = this.container?.getRoomObject(sprite.identifier);
          if (roomObject != null) {
            C = r(roomObject);
            map.set(sprite.identifier, C);
          }
        }
        if (
          C?.visibility === "hidden" ||
          sprite2.instanceId === C?._r64e603212ac23f ||
          (sprite2.spriteType === RoomObjectSpriteType.ROOM_PLANE && sprite2.skipMouseHandling)
        ) {
          s.push(sprite);
          sprite.visible = false;
          continue;
        }
        let W = C?.visibility !== "bounds" && sprite2.instanceId !== C?._r6eafea6894072f;
        if (W) {
          l = true;
        } else {
          o.push(sprite);
        }
        if (
          C?.avatarImage &&
          (sprite2.spriteType === RoomObjectSpriteType.AVATAR || sprite2.spriteType === RoomObjectSpriteType.AVATAR_OWN)
        ) {
          map2.set(sprite, sprite.nativeTexture);
          sprite.nativeTexture = C.avatarImage.texture;
        }
        let filters = sprite.filters;
        let k = W && sprite.blendMode === BlendMode.ADD;
        if (!k && filters.length === 0) continue;
        let S = filters.filter(
          (V) =>
            V !== this._avatarHighlightFilter && V !== this._canvasHighlightFilter && !C?._r6e105883445000?.includes(V),
        );
        if (k) {
          f ??= createBrightnessToAlphaFilter();
          S.push(f);
        } else if (S.length === filters.length) continue;
        d.push({ sprite, filters });
        sprite.filters = S;
      }
      let localBounds = this.scene.getPixiContainer().getLocalBounds();
      let _ = t ? this._canvasWidth : Math.max(1, Math.ceil(localBounds.width));
      let u = t ? this._canvasHeight : Math.max(1, Math.ceil(localBounds.height));
      let p = t
        ? new FlashMatrix(this.displayScale, 0, 0, this.displayScale, this._screenOffsetX, this._screenOffsetY)
        : new FlashMatrix(1, 0, 0, 1, -localBounds.x, -localBounds.y);
      for (let v of o) v.visible = false;
      let bitmapData = new BitmapData(_, u, true, e);
      try {
        if (l) {
          bitmapData.draw(this.scene, p, null, null, null, t && this._zoomProxyActive);
        }
        return bitmapData;
      } catch (error) {
        throw (bitmapData.dispose(), error);
      }
    } finally {
      for (let b of s) b.visible = true;
      for (let b of o) b.visible = true;
      for (let [b, _] of map2) b.nativeTexture = _;
      for (let { sprite: b, filters: _ } of d) b.filters = _;
      f?.destroy();
    }
  }
  skipSpriteVisibilityChecking() {
    this._noSpriteVisibilityChecking = true;
    this.render(-1, true);
  }
  resumeSpriteVisibilityChecking() {
    this._noSpriteVisibilityChecking = false;
  }
  handleMouseEvent(e, t, r, a, s, o, d) {
    e -= this._screenOffsetX;
    t -= this._screenOffsetY;
    this._mouseLocation.x = e / this.displayScale;
    this._mouseLocation.y = t / this.displayScale;
    if (this._mouseCheckCount > 0 && r === FlashMouseEvent.MOUSE_MOVE) return this._mouseSpriteWasHit;
    this._eventId++;
    let c = false;
    if (r === FlashMouseEvent.CLICK || r === FlashMouseEvent.DOUBLE_CLICK) {
      c = this.checkMouseClickHits(
        e / this.displayScale,
        t / this.displayScale,
        r === FlashMouseEvent.DOUBLE_CLICK,
        a,
        s,
        o,
        d,
      );
    }
    this._mouseSpriteWasHit = this.checkMouseHits(e / this.displayScale, t / this.displayScale, r, a, s, o, d) || c;
    this._mouseCheckCount++;
    return this._mouseSpriteWasHit;
  }
  getRoomObjectsAtPoint(e, t, r) {
    let a = (e - this._screenOffsetX) / this.displayScale;
    let s = (t - this._screenOffsetY) / this.displayScale;
    let map = new Map();
    for (let i = this.activeSpriteCount - 1; i >= 0; i--) {
      let sprite = this.getSprite(i);
      if (sprite == null || sprite.skipMouseHandling) continue;
      let objectId = this.getObjectId(sprite);
      if (!map.has(objectId) && sprite.hitTestWithTolerance(a - sprite.x, s - sprite.y, r)) {
        let roomObject = this.container?.getRoomObject(objectId);
        if (roomObject != null) {
          map.set(objectId, roomObject);
        }
      }
    }
    return [...map.values()];
  }
  setHighlightedObject(e, highlightAvatarOnly) {
    this._highlightedObjectId = e == null ? null : (this.container?.getRoomObjectIdentifier(e) ?? null);
    this._highlightAvatarOnly = highlightAvatarOnly;
  }
  setRoomColor(spriteRoomColor) {
    if (spriteRoomColor !== this._spriteRoomColor) {
      this._spriteRoomColor = spriteRoomColor;
      for (let i = 0; i < this.activeSpriteCount; i++) {
        let sprite = this.getSprite(i);
        if (sprite != null) {
          this.applyRoomColor(sprite);
        }
      }
      this._zoomProxyDirty = true;
    }
  }
  applyRoomColor(e) {
    let t = e.blendMode === BlendMode.ADD || e.blendMode === BlendMode.SCREEN;
    e.roomColor = t ? 16777215 : this._spriteRoomColor;
  }
  update() {
    this._mouseCheckCount = 0;
  }
  getId() {
    return this._id;
  }
  createMouseEvent(e, t, r, a, s, o, d, c, f, l) {
    let b = e - this._canvasWidth / 2;
    let _ = t - this._canvasHeight / 2;
    let u = `canvas_${this._id}`;
    return new RoomSpriteMouseEvent(s, `${u}_${this._eventId}`, u, o, b, _, r, a, c, d, f, l);
  }
  bufferMouseEvent(roomSpriteMouseEvent, t) {
    this._eventCache.delete(t);
    this._eventCache.set(t, roomSpriteMouseEvent);
  }
  processMouseEvents() {
    if (this.container != null) {
      for (let [e, t] of this._eventCache.entries()) {
        let roomObject = this.container.getRoomObject(e);
        if (roomObject == null) continue;
        if (this._mouseListener != null) {
          this._mouseListener.processRoomCanvasMouseEvent(t, roomObject, this._canvasGeometry);
          continue;
        }
        roomObject.getMouseHandler()?.mouseEvent(t, this._canvasGeometry);
      }
      this._eventCache.clear();
    }
  }
  getObjectId(extendedSprite) {
    return extendedSprite?.identifier ?? "";
  }
  ensureMaskSprite() {
    if (this._canvasMaskSprite == null) {
      this._canvasMaskSprite = new FlashSprite();
      this._canvasMaskSprite.name = "mask";
      if (this._useMask) {
        this.master.addChild(this._canvasMaskSprite);
        this.display.mask = this._canvasMaskSprite;
      }
    }
  }
  updateZoomProxy() {
    let e = this.shouldUseZoomProxy();
    let t = false;
    if (this._zoomProxyActive !== e) {
      this._zoomProxyActive = e;
      this._zoomProxyDirty = true;
      t = true;
    }
    if (this.display.scaleX !== this.displayScale || this.display.scaleY !== this.displayScale) {
      this.display.scaleX = this.displayScale;
      this.display.scaleY = this.displayScale;
      t = true;
    }
    if (this.scene.scaleX !== 1 || this.scene.scaleY !== 1) {
      this.scene.scaleX = 1;
      this.scene.scaleY = 1;
      t = true;
    }
    if (this.scene.visible === e) {
      this.scene.visible = !e;
      t = true;
    }
    if (this._zoomProxy.visible !== e) {
      this._zoomProxy.visible = e;
      t = true;
    }
    if (this._zoomProxy.scaleX !== 1 || this._zoomProxy.scaleY !== 1) {
      this._zoomProxy.scaleX = 1;
      this._zoomProxy.scaleY = 1;
      t = true;
    }
    if (e) {
      let r =
        Math.floor(
          Math.min(
            -this._screenOffsetX / this.displayScale,
            (this._canvasWidth - this._screenOffsetX) / this.displayScale,
          ),
        ) - 1;
      let a =
        Math.floor(
          Math.min(
            -this._screenOffsetY / this.displayScale,
            (this._canvasHeight - this._screenOffsetY) / this.displayScale,
          ),
        ) - 1;
      if (this._zoomProxy.x !== r || this._zoomProxy.y !== a) {
        this._zoomProxy.x = r;
        this._zoomProxy.y = a;
        this._zoomProxyDirty = true;
        t = true;
      }
      if (this.ensureZoomProxyTexture()) {
        t = true;
      }
    } else if (this._zoomProxyTexture != null) {
      this.disposeZoomProxyTexture();
      t = true;
    }
    return t;
  }
  shouldUseZoomProxy() {
    return !this._hasBlendedSprites && this._scale > 0 && this._scale < 1 && getApplicationRenderer() != null;
  }
  ensureZoomProxyTexture() {
    let e = Math.ceil(this._canvasWidth / this._scale) + 3;
    let t = Math.ceil(this._canvasHeight / this._scale) + 3;
    return this._zoomProxyTexture != null && this._zoomProxyTexture.width === e && this._zoomProxyTexture.height === t
      ? false
      : (this.disposeZoomProxyTexture(),
        (this._zoomProxyTexture = createRenderTexture(e, t)),
        setDisplayObjectTexture(this._zoomProxy, this._zoomProxyTexture),
        setTextureScaleMode(this._zoomProxyTexture, "linear"),
        (this._zoomProxyDirty = true),
        true);
  }
  disposeZoomProxyTexture() {
    setDisplayObjectTexture(this._zoomProxy, null);
    destroyTexture(this._zoomProxyTexture);
    this._zoomProxyTexture = null;
  }
  renderZoomProxy(e) {
    if (!this._zoomProxyActive || this._zoomProxyTexture == null || (!this._zoomProxyDirty && !e)) return;
    let visible = this.scene.visible;
    try {
      this.scene.visible = true;
      let flashMatrix = new FlashMatrix(1, 0, 0, 1, -this._zoomProxy.x, -this._zoomProxy.y);
      if (renderDisplayObject(this.scene, this._zoomProxyTexture, true, flashMatrix)) {
        this._zoomProxyDirty = false;
      }
    } finally {
      this.scene.visible = visible;
    }
  }
  getRoomObjectCacheItem(e) {
    return this._roomObjectCache.getObjectCache(e);
  }
  renderObject(roomObject, t, r, a, s) {
    let visualization = roomObject.getVisualization();
    if (visualization == null) {
      this._roomObjectCache.removeObjectCache(t);
      return 0;
    }
    let roomObjectCacheItem = this.getRoomObjectCacheItem(t);
    roomObjectCacheItem.objectId = roomObject.getId();
    let location = roomObjectCacheItem.location;
    let sprites = roomObjectCacheItem.sprites;
    let screenLocation = location.getScreenLocation(roomObject, this._canvasGeometry);
    if (screenLocation == null) {
      this._roomObjectCache.removeObjectCache(t);
      return 0;
    }
    visualization.update(this._canvasGeometry, r, !sprites.isEmpty || a, this._skipObjectUpdate && this._runningSlow);
    if (location.locationChanged) {
      a = true;
    }
    if (!sprites.needsUpdate(visualization.instanceId, visualization.updateId) && !a) return sprites.spriteCount;
    let spriteCount = visualization.spriteCount;
    let _ = hasAdditionalSprites(visualization) ? visualization : null;
    let u = spriteCount + (_?.additionalSpriteCount ?? 0);
    let p = screenLocation.x;
    let m = screenLocation.y;
    let v = screenLocation.z;
    v += Math.abs(p) * 12e-8;
    let w = p + Math.trunc(this._canvasWidth / 2);
    let I = m + Math.trunc(this._canvasHeight / 2);
    let C = 0;
    for (let i = 0; i < u; i++) {
      let T = i < spriteCount ? visualization.getSprite(i) : _.getAdditionalSprite(i - spriteCount);
      let asset = T?.asset ?? null;
      let nativeTexture = T?.nativeTexture ?? null;
      if (T == null || !T.visible || (asset == null && nativeTexture == null)) continue;
      this.trackBitmapSprite(roomObject, t, T);
      let width = T.width;
      let height = T.height;
      if (width <= 0 || height <= 0) continue;
      let X = this.snapSpriteCoordinate(
        w + T.offsetX + (nativeTexture != null && T.flipH ? width : 0),
        this._screenOffsetX,
      );
      let Y = this.snapSpriteCoordinate(
        I + T.offsetY + (nativeTexture != null && T.flipV ? height : 0),
        this._screenOffsetY,
      );
      let te = X + this._screenOffsetX;
      let J = Y + this._screenOffsetY;
      let ce = nativeTexture != null && T.flipH ? te - width : te;
      let Ue = nativeTexture != null && T.flipV ? J - height : J;
      if (!this._noSpriteVisibilityChecking && !this.rectangleVisible(ce, Ue, width, height)) continue;
      let me = sprites.getSprite(C);
      if (me == null) {
        me = new SortableSprite();
        sprites.addSprite(me);
        this._sortableSprites.push(me);
        me.name = t;
      }
      if (T.spriteType === RoomObjectSpriteType.AVATAR || T.spriteType === RoomObjectSpriteType.AVATAR_OWN) {
        T.libraryAssetName = roomObject.getAvatarLibraryAssetName();
      }
      me.x = X;
      me.y = Y;
      me.z = v + T.relativeDepth + 37e-12 * s;
      me.sprite = T;
      me.additional = i >= spriteCount;
      C++;
      s++;
    }
    sprites.setSpriteCount(C);
    return C;
  }
  snapSpriteCoordinate(e, t) {
    return this._scale === 0.5 ? e : (Math.round(t + e * this.displayScale) - t) / this.displayScale;
  }
  rectangleVisible(e, t, r, a) {
    if (this.displayScale !== 1) {
      e = (e - this._screenOffsetX) * this.displayScale + this._screenOffsetX;
      t = (t - this._screenOffsetY) * this.displayScale + this._screenOffsetY;
      r *= this.displayScale;
      a *= this.displayScale;
      if (r < 0) {
        e += r;
        r = -r;
      }
      if (a < 0) {
        t += a;
        a = -a;
      }
    }
    return e < this._canvasWidth && e + r >= 0 && t < this._canvasHeight && t + a >= 0;
  }
  calculateUpdateInterval(e) {
    if (this._roomSpriteCanvasRenderTimestamp <= 0) return;
    let t = e - this._roomSpriteCanvasRenderTimestamp;
    if (
      !(t <= 0) &&
      (t > RoomSpriteCanvas.SLOW_FRAME_UPDATE_INTERVAL * 3 && (this._haltedInterval = t),
      !(t > RoomSpriteCanvas.MAXIMUM_VALID_FRAME_UPDATE_INTERVAL) &&
        (this._renderedFrameCount++,
        !(this._renderedFrameCount <= RoomSpriteCanvas.SKIP_FRAME_COUNT_FOR_UPDATE_INTERVAL) &&
          (this._updateIntervalSampleCount++,
          (this._updateIntervalSum += t),
          (this._renderDurationSum += this._lastRenderDuration),
          !(this._updateIntervalSampleCount < RoomSpriteCanvas.UPDATE_INTERVAL_AVERAGE_PERIOD))))
    ) {
      this._averageUpdateInterval = this._updateIntervalSum / this._updateIntervalSampleCount;
      this._averageRenderDuration = this._renderDurationSum / this._updateIntervalSampleCount;
      this._updateIntervalSampleCount = 0;
      this._updateIntervalSum = 0;
      this._renderDurationSum = 0;
      if (!this._runningSlow && this._averageUpdateInterval > RoomSpriteCanvas.SLOW_FRAME_UPDATE_INTERVAL) {
        this._runningSlow = true;
      } else {
        if (this._runningSlow && this._averageUpdateInterval < RoomSpriteCanvas.FAST_FRAME_UPDATE_INTERVAL) {
          this._runningSlow = false;
        }
      }
      if (this._fpsCounterEnabled) {
        let r = (1e3 / this._averageUpdateInterval).toFixed(1);
        let a = this._averageRenderDuration < 1 ? "<1.0" : this._averageRenderDuration.toFixed(1);
        let s =
          this._pingMs >= 0
            ? `ping: ${this._pingMs}ms
`
            : "";
        let host = RendererSettings.host;
        s += `render fps: ${host == null ? "unavailable" : host.renderFps.toFixed(1)}`;
        s += `
room update fps: ${r}
room update time: ${a}ms`;
        s += `
graphics: ${host == null ? "unavailable" : rendererBackendLabels[host.backend]}`;
        let rendererName = host?.rendererName;
        if (rendererName != null) {
          s += `
renderer: ${rendererName.length > 56 ? `${rendererName.slice(0, 53)}...` : rendererName}`;
        }
        if (this._haltedInterval > 0) {
          s += `
halted ${this._haltedInterval}ms`;
        }
        this.ensureFpsCounterField().text = s;
      }
      this._haltedInterval = 0;
    }
  }
  ensureFpsCounterField() {
    if (this._fpsCounterField != null) return this._fpsCounterField;
    let textField = new TextField();
    textField.defaultTextFormat = new FlashTextFormat(
      "Verdana",
      9,
      16733440,
      null,
      null,
      null,
      null,
      null,
      TextFormatAlign.RIGHT,
    );
    textField.background = false;
    textField.backgroundColor = 0;
    textField.multiline = true;
    textField.mouseEnabled = false;
    textField.selectable = false;
    textField.width = 320;
    textField.height = 115;
    this._fpsCounterField = textField;
    this.positionFpsCounterField();
    if (!this._useMask) {
      this.master.addChild(textField);
    }
    return textField;
  }
  positionFpsCounterField() {
    if (this._fpsCounterField != null) {
      this._fpsCounterField.width = Math.min(320, Math.max(100, this._canvasWidth - 40));
      this._fpsCounterField.x = Math.max(0, this._canvasWidth - (this._fpsCounterField.width + 20));
      this._fpsCounterField.y = Math.max(0, this._canvasHeight - (this._fpsCounterField.height + 60));
    }
  }
  _r56e8971cbbb22f(e, t) {
    if (e instanceof BitmapData) {
      e.fillRect(e.rect, 4278190080);
    }
    let colorTransform = new ColorTransform(0, 0, 0);
    let flashMatrix = new FlashMatrix();
    let display = this.display;
    for (let i = 0; i < this.activeSpriteCount; i++) {
      let sprite = this.getSprite(i);
      if (!sprite?.visible || sprite.alpha === 0 || sprite.blendMode === BlendMode.ADD) continue;
      let roomObject = this.container?.getRoomObject(sprite.identifier);
      let f = roomObject == null ? 0 : (t.get(roomObject) ?? 0);
      flashMatrix.a = sprite.scaleX * display.scaleX;
      flashMatrix.d = sprite.scaleY * display.scaleY;
      flashMatrix.tx = display.x + sprite.x * display.scaleX;
      flashMatrix.ty = display.y + sprite.y * display.scaleY;
      let nativeTexture = sprite.nativeTexture;
      let b = Math.round(f * 255);
      if (e instanceof LightMaskRenderer) {
        let u = nativeTexture ?? sprite.bitmapData?.texture;
        if (u != null) {
          e.add(u, b, sprite.alpha, flashMatrix);
        }
        continue;
      }
      colorTransform.redOffset = colorTransform.greenOffset = colorTransform.blueOffset = b;
      colorTransform.alphaMultiplier = sprite.alpha;
      let bitmapData = sprite.bitmapData ?? (nativeTexture == null ? null : BitmapData.fromTexture(nativeTexture));
      if (bitmapData != null)
        try {
          e.draw(bitmapData, flashMatrix, colorTransform);
        } finally {
          if (bitmapData !== sprite.bitmapData) {
            bitmapData.dispose();
          }
        }
    }
  }
  getSprite(e) {
    return e < 0 || e >= this._spriteCount || e >= this.scene.numChildren ? null : this.scene.getChildAt(e);
  }
  createSprite(sortableSprite, t = -1) {
    let sprite = sortableSprite.sprite;
    if (sprite == null) return;
    let a = this._spritePool.pop() ?? null;
    if (a == null) {
      a = new ExtendedSprite();
    }
    a.x = sortableSprite.x;
    a.y = sortableSprite.y;
    a.offsetRefX = sprite.offsetX;
    a.offsetRefY = sprite.offsetY;
    a.identifier = sortableSprite.name;
    a.alpha = sprite.alpha / 255;
    a.tag = sprite.tag;
    a.blendMode = sprite.blendMode;
    this.applyRoomColor(a);
    this.updateSpriteFilters(a, sortableSprite, sprite);
    a.varyingDepth = sprite.varyingDepth;
    a.clickHandling = sprite.clickHandling;
    a.skipMouseHandling = sprite.skipMouseHandling;
    a.smoothing = false;
    a._pixelSnapping = "always";
    a.visible = true;
    this.updateSpriteBitmap(a, sprite);
    this.updateEnterRoomEffect(a, sprite, RoomEnterEffect.isVisualizationOn());
    a.alphaTolerance = sprite.alphaTolerance;
    if (t < 0 || t >= this._spriteCount) {
      this.scene.addChild(a);
      this._spriteCount++;
    } else {
      this.scene.addChildAt(a, t);
    }
    this.activeSpriteCount++;
    this._zoomProxyDirty = true;
  }
  updateSprite(e, sortableSprite) {
    if (e >= this._spriteCount) {
      this.createSprite(sortableSprite);
      return true;
    }
    let sprite = sortableSprite.sprite;
    if (sprite == null) return false;
    let sprite2 = this.getSprite(e);
    if (sprite2 == null) return false;
    let nativeTexture = sprite2.nativeTexture;
    let nativeTexture2 = sprite.nativeTexture;
    let d = nativeTexture != null && nativeTexture.source == null;
    let c = nativeTexture2 != null && nativeTexture2.source == null;
    if (d && !c) {
      this.scene.removeChildAt(e);
      this.cleanSprite(sprite2, true);
      this.createSprite(sortableSprite, e);
      return true;
    }
    if (sprite2.varyingDepth !== sprite.varyingDepth)
      return sprite2.varyingDepth && !sprite.varyingDepth
        ? (this.scene.removeChildAt(e),
          this._spritePool.push(sprite2),
          (this._zoomProxyDirty = true),
          this.updateSprite(e, sortableSprite))
        : (this.createSprite(sortableSprite, e), true);
    let f = RoomEnterEffect.isVisualizationOn();
    let l = false;
    let b = d || sprite2.needsUpdate(sprite.instanceId, sprite.updateId) || f;
    if (b) {
      sprite2.alphaTolerance = sprite.alphaTolerance;
      sprite2.alpha = sprite.alpha / 255;
      sprite2.tag = sprite.tag;
      sprite2.identifier = sortableSprite.name;
      sprite2.varyingDepth = sprite.varyingDepth;
      sprite2.blendMode = sprite.blendMode;
      this.applyRoomColor(sprite2);
      sprite2.clickHandling = sprite.clickHandling;
      sprite2.skipMouseHandling = sprite.skipMouseHandling;
      this.updateSpriteBitmap(sprite2, sprite);
      this.updateEnterRoomEffect(sprite2, sprite, f);
      l = true;
    }
    let _ =
      this._highlightedObjectId !== this._previousHighlightedObjectId &&
      (sprite2.identifier === this._highlightedObjectId || sprite2.identifier === this._previousHighlightedObjectId);
    if (b || _) {
      this.updateSpriteFilters(sprite2, sortableSprite, sprite);
      l = true;
    }
    if (sprite2.visible !== sprite.visible) {
      l = true;
    }
    if (sprite2.x !== sortableSprite.x || sprite2.y !== sortableSprite.y) {
      l = true;
    }
    if (sprite2.offsetRefX !== sprite.offsetX || sprite2.offsetRefY !== sprite.offsetY) {
      l = true;
    }
    sprite2.visible = sprite.visible;
    sprite2.x = sortableSprite.x;
    sprite2.y = sortableSprite.y;
    sprite2.offsetRefX = sprite.offsetX;
    sprite2.offsetRefY = sprite.offsetY;
    if (l) {
      this._zoomProxyDirty = true;
    }
    return true;
  }
  updateSpriteFilters(e, t, r) {
    let a = null;
    if (this._highlightedObjectId === t.name && !t.additional && r.blendMode === BlendMode.NORMAL) {
      if (this._highlightAvatarOnly) {
        if (r.spriteType === RoomObjectSpriteType.AVATAR || r.spriteType === RoomObjectSpriteType.AVATAR_OWN) {
          this._avatarHighlightFilter ??= createColorMatrixRenderFilter([
            ...RoomSpriteCanvas.HIGHLIGHT_COLOR_MATRIX,
            0,
            0,
            0,
            0.8,
            0,
          ]);
          a = this._avatarHighlightFilter;
        }
      } else {
        this._canvasHighlightFilter ??= createColorMatrixRenderFilter([
          ...RoomSpriteCanvas.HIGHLIGHT_COLOR_MATRIX,
          0,
          0,
          0,
          1,
          0,
        ]);
        a = this._canvasHighlightFilter;
      }
    }
    let filters = r.filters ?? [];
    e.filters = a == null ? filters : [...filters, a];
  }
  updateEnterRoomEffect(extendedSprite, roomObjectSprite, r) {
    if (!(!r || (extendedSprite.bitmapData == null && extendedSprite.nativeTexture == null)))
      switch (roomObjectSprite.spriteType) {
        case RoomObjectSpriteType.AVATAR_OWN:
          break;
        case RoomObjectSpriteType.ROOM_PLANE:
          extendedSprite.alpha = RoomEnterEffect.getDelta(0.9);
          break;
        case RoomObjectSpriteType.AVATAR:
          extendedSprite.alpha = RoomEnterEffect.getDelta(0.5);
          break;
        default:
          extendedSprite.alpha = RoomEnterEffect.getDelta(0.1);
          break;
      }
  }
  cleanSprites(activeSpriteCount, t = false) {
    if (activeSpriteCount < 0) {
      activeSpriteCount = 0;
    }
    if (activeSpriteCount < this.activeSpriteCount || this.activeSpriteCount === 0) {
      for (let i = this._spriteCount - 1; i >= activeSpriteCount; i--) {
        let sprite = this.getSprite(i);
        if (sprite != null) {
          this.cleanSprite(sprite, t);
        }
      }
      this._zoomProxyDirty = true;
    }
    this.activeSpriteCount = activeSpriteCount;
  }
  cleanSprite(extendedSprite, t) {
    if (extendedSprite.filters.length > 0) {
      extendedSprite.filters = [];
    }
    if (t) {
      extendedSprite.visible = false;
      extendedSprite.dispose();
      return;
    }
    extendedSprite.visible = false;
    extendedSprite.nativeTexture = null;
    extendedSprite.tintColor = 16777215;
    extendedSprite.scaleX = 1;
    extendedSprite.scaleY = 1;
    extendedSprite.bitmapData = null;
    this._zoomProxyDirty = true;
  }
  updateSpriteBitmap(e, t) {
    if (t.nativeTexture != null) {
      if (e.bitmapData !== t.asset) {
        e.bitmapData = t.asset;
      }
      e.nativeTexture = t.nativeTexture;
      e.tintColor = t.color;
      e.scaleX = t.flipH ? -t.renderScale : t.renderScale;
      e.scaleY = t.flipV ? -t.renderScale : t.renderScale;
      return;
    }
    e.nativeTexture = null;
    e.tintColor = 16777215;
    e.scaleX = t.renderScale;
    e.scaleY = t.renderScale;
    let bitmapData = this.getBitmapData(t.asset, t.assetName, t.flipH, t.flipV, t.color);
    if (e.bitmapData !== bitmapData) {
      e.bitmapData = bitmapData;
    }
  }
  trackBitmapSprite(e, t, r) {
    if (r.nativeTexture != null || r.asset == null || r.spriteType !== RoomObjectSpriteType.DEFAULT) return;
    let a = `${t}:${e.getId()}:${e.getType()}`;
    if (!this._bitmapSpriteKeys.has(a)) {
      this._bitmapSpriteKeys.add(a);
    }
  }
  getBitmapData(bitmapData, t, r, a, s) {
    if (bitmapData == null) return null;
    s &= 16777215;
    if (!r && !a && s === 16777215) return bitmapData;
    if (r || a) {
      let flippedBitmapData = this.getFlippedBitmapData(bitmapData, t, true, r, a);
      return flippedBitmapData != null && s !== 16777215
        ? this.getColoredBitmapData(flippedBitmapData, "", s, true)
        : flippedBitmapData;
    }
    return this.getColoredBitmapData(bitmapData, t, s, true);
  }
  getFlippedBitmapData(bitmapData, t, r = false, a = true, s = false) {
    let o = `${t}${a ? " FH" : ""}${s ? " FV" : ""}`;
    let d = t.length > 0 ? this._bitmapDataCache.getBitmapData(o) : null;
    if (d != null || !r) return d;
    try {
      d = new ExtendedBitmapData(bitmapData.width, bitmapData.height, true, 16777215);
    } catch {
      d = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    let flashMatrix = new FlashMatrix();
    if (a) {
      flashMatrix.scale(-1, 1);
      flashMatrix.translate(bitmapData.width, 0);
    }
    if (s) {
      flashMatrix.scale(1, -1);
      flashMatrix.translate(0, bitmapData.height);
    }
    d.draw(bitmapData, flashMatrix);
    if (t.length > 0) {
      this._bitmapDataCache.addBitmapData(o, d);
    }
    return d;
  }
  getColoredBitmapData(bitmapData, t, r, a = false) {
    let s = `${t} ${r}`;
    let o = t.length > 0 ? this._bitmapDataCache.getBitmapData(s) : null;
    if (o != null || !a) return o;
    let d = (r >> 16) & 255;
    let c = (r >> 8) & 255;
    let f = r & 255;
    try {
      o = new ExtendedBitmapData(bitmapData.width, bitmapData.height, true, 16777215);
      o.copyPixels(bitmapData, bitmapData.rect, RoomSpriteCanvas.ZERO_POINT);
    } catch {
      o = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    this._colorTransform.redMultiplier = d / 255;
    this._colorTransform.greenMultiplier = c / 255;
    this._colorTransform.blueMultiplier = f / 255;
    o.colorTransform(o.rect, this._colorTransform);
    if (t.length > 0) {
      this._bitmapDataCache.addBitmapData(s, o);
    }
    return o;
  }
  checkMouseClickHits(e, t, r, a = false, s = false, o = false, d = false) {
    let c = false;
    let f = [];
    let l = r ? FlashMouseEvent.DOUBLE_CLICK : FlashMouseEvent.CLICK;
    for (let i = this.activeSpriteCount - 1; i >= 0; i--) {
      let sprite = this.getSprite(i);
      if (!(sprite == null || !sprite.clickHandling) && sprite.hitTest(e - sprite.x, t - sprite.y)) {
        let objectId = this.getObjectId(sprite);
        if (!f.includes(objectId)) {
          let mouseEvent = this.createMouseEvent(e, t, e - sprite.x, t - sprite.y, l, sprite.tag, a, s, o, d);
          this.bufferMouseEvent(mouseEvent, objectId);
          f.push(objectId);
        }
        c = true;
      }
    }
    this.processMouseEvents();
    return c;
  }
  checkMouseHits(mouseOldX, mouseOldY, r, a = false, s = false, o = false, d = false) {
    let c = false;
    let f = [];
    let l = true;
    for (let i = this.activeSpriteCount - 1; i >= 0; i--) {
      let sprite = this.getSprite(i);
      if (
        sprite == null ||
        !sprite.hitTest(mouseOldX - sprite.x, mouseOldY - sprite.y, l) ||
        sprite.skipMouseHandling ||
        (sprite.clickHandling && (r === FlashMouseEvent.CLICK || r === FlashMouseEvent.DOUBLE_CLICK))
      )
        continue;
      let objectId = this.getObjectId(sprite);
      if (f.includes(objectId)) {
        c = true;
        continue;
      }
      let tag = sprite.tag;
      let m = this._mouseActiveObjects.get(objectId) ?? null;
      if (m != null && m.spriteTag !== tag) {
        this.bufferMouseEvent(
          this.createMouseEvent(0, 0, 0, 0, FlashMouseEvent.ROLL_OUT, m.spriteTag, a, s, o, d),
          objectId,
        );
      }
      let v =
        r === FlashMouseEvent.MOUSE_MOVE && (m == null || m.spriteTag !== tag)
          ? this.createMouseEvent(
              mouseOldX,
              mouseOldY,
              mouseOldX - sprite.x,
              mouseOldY - sprite.y,
              FlashMouseEvent.ROLL_OVER,
              tag,
              a,
              s,
              o,
              d,
            )
          : this.createMouseEvent(mouseOldX, mouseOldY, mouseOldX - sprite.x, mouseOldY - sprite.y, r, tag, a, s, o, d);
      v.spriteOffsetX = sprite.offsetRefX;
      v.spriteOffsetY = sprite.offsetRefY;
      if (m == null) {
        m = new ObjectMouseData();
        m.objectId = objectId;
        this._mouseActiveObjects.set(objectId, m);
      }
      m.spriteTag = tag;
      if (r !== FlashMouseEvent.MOUSE_MOVE || mouseOldX !== this._mouseOldX || mouseOldY !== this._mouseOldY) {
        this.bufferMouseEvent(v, objectId);
      }
      f.push(objectId);
      c = true;
    }
    for (let b of [...this._mouseActiveObjects.keys()]) {
      if (f.includes(b)) continue;
      let _ = this._mouseActiveObjects.get(b) ?? null;
      if (_ != null) {
        this._mouseActiveObjects.delete(b);
        this.bufferMouseEvent(this.createMouseEvent(0, 0, 0, 0, FlashMouseEvent.ROLL_OUT, _.spriteTag, a, s, o, d), b);
      }
    }
    this.processMouseEvents();
    this._mouseOldX = mouseOldX;
    this._mouseOldY = mouseOldY;
    return c;
  }
};
