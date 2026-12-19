var RoomSpriteCanvas = class RoomSpriteCanvas {
  constructor(e, t, r, a, s) {
    this.container = e;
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
  set useMask(e) {
    this._useMask = e;
    this.ensureMaskSprite();
    if (this._canvasMaskSprite != null) {
      if (e) {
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
  set screenOffsetX(e) {
    this._mouseLocation.x -= e - this._screenOffsetX;
    this._screenOffsetX = e;
  }
  get screenOffsetY() {
    return this._screenOffsetY;
  }
  set screenOffsetY(e) {
    this._mouseLocation.y -= e - this._screenOffsetY;
    this._screenOffsetY = e;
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
  set mouseListener(e) {
    this._mouseListener = e;
  }
  get fpsCounterEnabled() {
    return this._fpsCounterEnabled;
  }
  set fpsCounterEnabled(e) {
    this._fpsCounterEnabled = e;
    if (e) {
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
  set pingMs(e) {
    this._pingMs = e;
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
  render(e, t = false) {
    if (
      this.container == null ||
      (e === -1 && (e = this._roomSpriteCanvasRenderTimestamp + 1), e === this._roomSpriteCanvasRenderTimestamp)
    )
      return;
    let r = getTimer();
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
    let s = this.container.getRoomObjectCount();
    for (let d = 0; d < s; d++) {
      let c = this.container.getRoomObjectWithIndex(d);
      if (c == null) continue;
      let f = this.container.getRoomObjectIdWithIndex(d);
      if (f != null) {
        a += this.renderObject(c, f, e, t, a);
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
    for (let d = 0; d < a; d++) {
      let c = this._sortableSprites[d];
      this.updateSprite(d, c);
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
    this._lastRenderDuration = getTimer() - r;
    this.calculateUpdateInterval(e);
    this._roomSpriteCanvasRenderTimestamp = e;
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
  setTransform(e, t, r, a) {
    if (this.master == null || this.display == null) return;
    let s = r ?? new FlashPoint(this._canvasWidth / 2, this._canvasHeight / 2);
    let o = a ?? s;
    let d = new FlashPoint(
      (s.x - this._screenOffsetX) / this.displayScale,
      (s.y - this._screenOffsetY) / this.displayScale,
    );
    this._scale = e;
    this._isFlipped = t;
    this.screenOffsetX = o.x - d.x * this.displayScale;
    this.screenOffsetY = o.y - d.y * this.displayScale;
    this._zoomProxyDirty = true;
  }
  _re7e27d9e78529a(e = 0, t = false, r) {
    if (t) return this._r43ec2d10d17a92(e, true, r);
    let a = this._noSpriteVisibilityChecking;
    this._noSpriteVisibilityChecking = true;
    let s = this._scale;
    let o = this._screenOffsetX;
    let d = this._screenOffsetY;
    let c = this.display.stage?.quality ?? null;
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
      this._noSpriteVisibilityChecking = a;
      this.setScale(s);
      this._screenOffsetX = o;
      this._screenOffsetY = d;
      this._zoomProxyDirty = true;
      if (this.display.stage != null && c != null) {
        this.display.stage.quality = c;
      }
    }
  }
  _r43ec2d10d17a92(e, t, r) {
    let a = new Map();
    let s = [];
    let o = [];
    let d = [];
    let c = new Map();
    let f = null;
    let l = false;
    try {
      for (let v = 0; v < this.activeSpriteCount; v++) {
        let w = this.getSprite(v);
        let I = this._sortableSprites[v]?.sprite;
        if (!w?.visible || I == null) continue;
        let C = a.get(w.identifier);
        if (r && !C) {
          let V = this.container?.getRoomObject(w.identifier);
          if (V != null) {
            C = r(V);
            a.set(w.identifier, C);
          }
        }
        if (
          C?.visibility === "hidden" ||
          I.instanceId === C?._r64e603212ac23f ||
          (I.spriteType === RoomObjectSpriteType.ROOM_PLANE && I.skipMouseHandling)
        ) {
          s.push(w);
          w.visible = false;
          continue;
        }
        let W = C?.visibility !== "bounds" && I.instanceId !== C?._r6eafea6894072f;
        if (W) {
          l = true;
        } else {
          o.push(w);
        }
        if (
          C?.avatarImage &&
          (I.spriteType === RoomObjectSpriteType.AVATAR || I.spriteType === RoomObjectSpriteType.AVATAR_OWN)
        ) {
          c.set(w, w.nativeTexture);
          w.nativeTexture = C.avatarImage.texture;
        }
        let T = w.filters;
        let k = W && w.blendMode === BlendMode.ADD;
        if (!k && T.length === 0) continue;
        let S = T.filter(
          (V) =>
            V !== this._avatarHighlightFilter && V !== this._canvasHighlightFilter && !C?._r6e105883445000?.includes(V),
        );
        if (k) {
          f ??= createBrightnessToAlphaFilter();
          S.push(f);
        } else if (S.length === T.length) continue;
        d.push({ sprite: w, filters: T });
        w.filters = S;
      }
      let b = this.scene.getPixiContainer().getLocalBounds();
      let _ = t ? this._canvasWidth : Math.max(1, Math.ceil(b.width));
      let u = t ? this._canvasHeight : Math.max(1, Math.ceil(b.height));
      let p = t
        ? new FlashMatrix(this.displayScale, 0, 0, this.displayScale, this._screenOffsetX, this._screenOffsetY)
        : new FlashMatrix(1, 0, 0, 1, -b.x, -b.y);
      for (let v of o) v.visible = false;
      let m = new BitmapData(_, u, true, e);
      try {
        if (l) {
          m.draw(this.scene, p, null, null, null, t && this._zoomProxyActive);
        }
        return m;
      } catch (v) {
        throw (m.dispose(), v);
      }
    } finally {
      for (let b of s) b.visible = true;
      for (let b of o) b.visible = true;
      for (let [b, _] of c) b.nativeTexture = _;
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
    let o = new Map();
    for (let d = this.activeSpriteCount - 1; d >= 0; d--) {
      let c = this.getSprite(d);
      if (c == null || c.skipMouseHandling) continue;
      let f = this.getObjectId(c);
      if (!o.has(f) && c.hitTestWithTolerance(a - c.x, s - c.y, r)) {
        let l = this.container?.getRoomObject(f);
        if (l != null) {
          o.set(f, l);
        }
      }
    }
    return [...o.values()];
  }
  setHighlightedObject(e, t) {
    this._highlightedObjectId = e == null ? null : (this.container?.getRoomObjectIdentifier(e) ?? null);
    this._highlightAvatarOnly = t;
  }
  setRoomColor(e) {
    if (e !== this._spriteRoomColor) {
      this._spriteRoomColor = e;
      for (let t = 0; t < this.activeSpriteCount; t++) {
        let r = this.getSprite(t);
        if (r != null) {
          this.applyRoomColor(r);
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
  bufferMouseEvent(e, t) {
    this._eventCache.delete(t);
    this._eventCache.set(t, e);
  }
  processMouseEvents() {
    if (this.container != null) {
      for (let [e, t] of this._eventCache.entries()) {
        let r = this.container.getRoomObject(e);
        if (r == null) continue;
        if (this._mouseListener != null) {
          this._mouseListener.processRoomCanvasMouseEvent(t, r, this._canvasGeometry);
          continue;
        }
        r.getMouseHandler()?.mouseEvent(t, this._canvasGeometry);
      }
      this._eventCache.clear();
    }
  }
  getObjectId(e) {
    return e?.identifier ?? "";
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
    let t = this.scene.visible;
    try {
      this.scene.visible = true;
      let r = new FlashMatrix(1, 0, 0, 1, -this._zoomProxy.x, -this._zoomProxy.y);
      if (renderDisplayObject(this.scene, this._zoomProxyTexture, true, r)) {
        this._zoomProxyDirty = false;
      }
    } finally {
      this.scene.visible = t;
    }
  }
  getRoomObjectCacheItem(e) {
    return this._roomObjectCache.getObjectCache(e);
  }
  renderObject(e, t, r, a, s) {
    let o = e.getVisualization();
    if (o == null) {
      this._roomObjectCache.removeObjectCache(t);
      return 0;
    }
    let d = this.getRoomObjectCacheItem(t);
    d.objectId = e.getId();
    let c = d.location;
    let f = d.sprites;
    let l = c.getScreenLocation(e, this._canvasGeometry);
    if (l == null) {
      this._roomObjectCache.removeObjectCache(t);
      return 0;
    }
    o.update(this._canvasGeometry, r, !f.isEmpty || a, this._skipObjectUpdate && this._runningSlow);
    if (c.locationChanged) {
      a = true;
    }
    if (!f.needsUpdate(o.instanceId, o.updateId) && !a) return f.spriteCount;
    let b = o.spriteCount;
    let _ = hasAdditionalSprites(o) ? o : null;
    let u = b + (_?.additionalSpriteCount ?? 0);
    let p = l.x;
    let m = l.y;
    let v = l.z;
    v += Math.abs(p) * 12e-8;
    let w = p + Math.trunc(this._canvasWidth / 2);
    let I = m + Math.trunc(this._canvasHeight / 2);
    let C = 0;
    for (let W = 0; W < u; W++) {
      let T = W < b ? o.getSprite(W) : _.getAdditionalSprite(W - b);
      let k = T?.asset ?? null;
      let S = T?.nativeTexture ?? null;
      if (T == null || !T.visible || (k == null && S == null)) continue;
      this.trackBitmapSprite(e, t, T);
      let V = T.width;
      let z = T.height;
      if (V <= 0 || z <= 0) continue;
      let X = this.snapSpriteCoordinate(w + T.offsetX + (S != null && T.flipH ? V : 0), this._screenOffsetX);
      let Y = this.snapSpriteCoordinate(I + T.offsetY + (S != null && T.flipV ? z : 0), this._screenOffsetY);
      let te = X + this._screenOffsetX;
      let J = Y + this._screenOffsetY;
      let ce = S != null && T.flipH ? te - V : te;
      let Ue = S != null && T.flipV ? J - z : J;
      if (!this._noSpriteVisibilityChecking && !this.rectangleVisible(ce, Ue, V, z)) continue;
      let me = f.getSprite(C);
      if (me == null) {
        me = new SortableSprite();
        f.addSprite(me);
        this._sortableSprites.push(me);
        me.name = t;
      }
      if (T.spriteType === RoomObjectSpriteType.AVATAR || T.spriteType === RoomObjectSpriteType.AVATAR_OWN) {
        T.libraryAssetName = e.getAvatarLibraryAssetName();
      }
      me.x = X;
      me.y = Y;
      me.z = v + T.relativeDepth + 37e-12 * s;
      me.sprite = T;
      me.additional = W >= b;
      C++;
      s++;
    }
    f.setSpriteCount(C);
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
        let o = RendererSettings.host;
        s += `render fps: ${o == null ? "unavailable" : o.renderFps.toFixed(1)}`;
        s += `
room update fps: ${r}
room update time: ${a}ms`;
        s += `
graphics: ${o == null ? "unavailable" : rendererBackendLabels[o.backend]}`;
        let d = o?.rendererName;
        if (d != null) {
          s += `
renderer: ${d.length > 56 ? `${d.slice(0, 53)}...` : d}`;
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
    let e = new TextField();
    e.defaultTextFormat = new FlashTextFormat(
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
    e.background = false;
    e.backgroundColor = 0;
    e.multiline = true;
    e.mouseEnabled = false;
    e.selectable = false;
    e.width = 320;
    e.height = 115;
    this._fpsCounterField = e;
    this.positionFpsCounterField();
    if (!this._useMask) {
      this.master.addChild(e);
    }
    return e;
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
    let r = new ColorTransform(0, 0, 0);
    let a = new FlashMatrix();
    let s = this.display;
    for (let o = 0; o < this.activeSpriteCount; o++) {
      let d = this.getSprite(o);
      if (!d?.visible || d.alpha === 0 || d.blendMode === BlendMode.ADD) continue;
      let c = this.container?.getRoomObject(d.identifier);
      let f = c == null ? 0 : (t.get(c) ?? 0);
      a.a = d.scaleX * s.scaleX;
      a.d = d.scaleY * s.scaleY;
      a.tx = s.x + d.x * s.scaleX;
      a.ty = s.y + d.y * s.scaleY;
      let l = d.nativeTexture;
      let b = Math.round(f * 255);
      if (e instanceof LightMaskRenderer) {
        let u = l ?? d.bitmapData?.texture;
        if (u != null) {
          e.add(u, b, d.alpha, a);
        }
        continue;
      }
      r.redOffset = r.greenOffset = r.blueOffset = b;
      r.alphaMultiplier = d.alpha;
      let _ = d.bitmapData ?? (l == null ? null : BitmapData.fromTexture(l));
      if (_ != null)
        try {
          e.draw(_, a, r);
        } finally {
          if (_ !== d.bitmapData) {
            _.dispose();
          }
        }
    }
  }
  getSprite(e) {
    return e < 0 || e >= this._spriteCount || e >= this.scene.numChildren ? null : this.scene.getChildAt(e);
  }
  createSprite(e, t = -1) {
    let r = e.sprite;
    if (r == null) return;
    let a = this._spritePool.pop() ?? null;
    if (a == null) {
      a = new ExtendedSprite();
    }
    a.x = e.x;
    a.y = e.y;
    a.offsetRefX = r.offsetX;
    a.offsetRefY = r.offsetY;
    a.identifier = e.name;
    a.alpha = r.alpha / 255;
    a.tag = r.tag;
    a.blendMode = r.blendMode;
    this.applyRoomColor(a);
    this.updateSpriteFilters(a, e, r);
    a.varyingDepth = r.varyingDepth;
    a.clickHandling = r.clickHandling;
    a.skipMouseHandling = r.skipMouseHandling;
    a.smoothing = false;
    a._pixelSnapping = "always";
    a.visible = true;
    this.updateSpriteBitmap(a, r);
    this.updateEnterRoomEffect(a, r, RoomEnterEffect.isVisualizationOn());
    a.alphaTolerance = r.alphaTolerance;
    if (t < 0 || t >= this._spriteCount) {
      this.scene.addChild(a);
      this._spriteCount++;
    } else {
      this.scene.addChildAt(a, t);
    }
    this.activeSpriteCount++;
    this._zoomProxyDirty = true;
  }
  updateSprite(e, t) {
    if (e >= this._spriteCount) {
      this.createSprite(t);
      return true;
    }
    let r = t.sprite;
    if (r == null) return false;
    let a = this.getSprite(e);
    if (a == null) return false;
    let s = a.nativeTexture;
    let o = r.nativeTexture;
    let d = s != null && s.source == null;
    let c = o != null && o.source == null;
    if (d && !c) {
      this.scene.removeChildAt(e);
      this.cleanSprite(a, true);
      this.createSprite(t, e);
      return true;
    }
    if (a.varyingDepth !== r.varyingDepth)
      return a.varyingDepth && !r.varyingDepth
        ? (this.scene.removeChildAt(e),
          this._spritePool.push(a),
          (this._zoomProxyDirty = true),
          this.updateSprite(e, t))
        : (this.createSprite(t, e), true);
    let f = RoomEnterEffect.isVisualizationOn();
    let l = false;
    let b = d || a.needsUpdate(r.instanceId, r.updateId) || f;
    if (b) {
      a.alphaTolerance = r.alphaTolerance;
      a.alpha = r.alpha / 255;
      a.tag = r.tag;
      a.identifier = t.name;
      a.varyingDepth = r.varyingDepth;
      a.blendMode = r.blendMode;
      this.applyRoomColor(a);
      a.clickHandling = r.clickHandling;
      a.skipMouseHandling = r.skipMouseHandling;
      this.updateSpriteBitmap(a, r);
      this.updateEnterRoomEffect(a, r, f);
      l = true;
    }
    let _ =
      this._highlightedObjectId !== this._previousHighlightedObjectId &&
      (a.identifier === this._highlightedObjectId || a.identifier === this._previousHighlightedObjectId);
    if (b || _) {
      this.updateSpriteFilters(a, t, r);
      l = true;
    }
    if (a.visible !== r.visible) {
      l = true;
    }
    if (a.x !== t.x || a.y !== t.y) {
      l = true;
    }
    if (a.offsetRefX !== r.offsetX || a.offsetRefY !== r.offsetY) {
      l = true;
    }
    a.visible = r.visible;
    a.x = t.x;
    a.y = t.y;
    a.offsetRefX = r.offsetX;
    a.offsetRefY = r.offsetY;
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
    let s = r.filters ?? [];
    e.filters = a == null ? s : [...s, a];
  }
  updateEnterRoomEffect(e, t, r) {
    if (!(!r || (e.bitmapData == null && e.nativeTexture == null)))
      switch (t.spriteType) {
        case RoomObjectSpriteType.AVATAR_OWN:
          break;
        case RoomObjectSpriteType.ROOM_PLANE:
          e.alpha = RoomEnterEffect.getDelta(0.9);
          break;
        case RoomObjectSpriteType.AVATAR:
          e.alpha = RoomEnterEffect.getDelta(0.5);
          break;
        default:
          e.alpha = RoomEnterEffect.getDelta(0.1);
          break;
      }
  }
  cleanSprites(e, t = false) {
    if (e < 0) {
      e = 0;
    }
    if (e < this.activeSpriteCount || this.activeSpriteCount === 0) {
      for (let r = this._spriteCount - 1; r >= e; r--) {
        let a = this.getSprite(r);
        if (a != null) {
          this.cleanSprite(a, t);
        }
      }
      this._zoomProxyDirty = true;
    }
    this.activeSpriteCount = e;
  }
  cleanSprite(e, t) {
    if (e.filters.length > 0) {
      e.filters = [];
    }
    if (t) {
      e.visible = false;
      e.dispose();
      return;
    }
    e.visible = false;
    e.nativeTexture = null;
    e.tintColor = 16777215;
    e.scaleX = 1;
    e.scaleY = 1;
    e.bitmapData = null;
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
    let r = this.getBitmapData(t.asset, t.assetName, t.flipH, t.flipV, t.color);
    if (e.bitmapData !== r) {
      e.bitmapData = r;
    }
  }
  trackBitmapSprite(e, t, r) {
    if (r.nativeTexture != null || r.asset == null || r.spriteType !== RoomObjectSpriteType.DEFAULT) return;
    let a = `${t}:${e.getId()}:${e.getType()}`;
    if (!this._bitmapSpriteKeys.has(a)) {
      this._bitmapSpriteKeys.add(a);
    }
  }
  getBitmapData(e, t, r, a, s) {
    if (e == null) return null;
    s &= 16777215;
    if (!r && !a && s === 16777215) return e;
    if (r || a) {
      let o = this.getFlippedBitmapData(e, t, true, r, a);
      return o != null && s !== 16777215 ? this.getColoredBitmapData(o, "", s, true) : o;
    }
    return this.getColoredBitmapData(e, t, s, true);
  }
  getFlippedBitmapData(e, t, r = false, a = true, s = false) {
    let o = `${t}${a ? " FH" : ""}${s ? " FV" : ""}`;
    let d = t.length > 0 ? this._bitmapDataCache.getBitmapData(o) : null;
    if (d != null || !r) return d;
    try {
      d = new ExtendedBitmapData(e.width, e.height, true, 16777215);
    } catch {
      d = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    let c = new FlashMatrix();
    if (a) {
      c.scale(-1, 1);
      c.translate(e.width, 0);
    }
    if (s) {
      c.scale(1, -1);
      c.translate(0, e.height);
    }
    d.draw(e, c);
    if (t.length > 0) {
      this._bitmapDataCache.addBitmapData(o, d);
    }
    return d;
  }
  getColoredBitmapData(e, t, r, a = false) {
    let s = `${t} ${r}`;
    let o = t.length > 0 ? this._bitmapDataCache.getBitmapData(s) : null;
    if (o != null || !a) return o;
    let d = (r >> 16) & 255;
    let c = (r >> 8) & 255;
    let f = r & 255;
    try {
      o = new ExtendedBitmapData(e.width, e.height, true, 16777215);
      o.copyPixels(e, e.rect, RoomSpriteCanvas.ZERO_POINT);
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
    for (let b = this.activeSpriteCount - 1; b >= 0; b--) {
      let _ = this.getSprite(b);
      if (!(_ == null || !_.clickHandling) && _.hitTest(e - _.x, t - _.y)) {
        let u = this.getObjectId(_);
        if (!f.includes(u)) {
          let p = this.createMouseEvent(e, t, e - _.x, t - _.y, l, _.tag, a, s, o, d);
          this.bufferMouseEvent(p, u);
          f.push(u);
        }
        c = true;
      }
    }
    this.processMouseEvents();
    return c;
  }
  checkMouseHits(e, t, r, a = false, s = false, o = false, d = false) {
    let c = false;
    let f = [];
    let l = true;
    for (let b = this.activeSpriteCount - 1; b >= 0; b--) {
      let _ = this.getSprite(b);
      if (
        _ == null ||
        !_.hitTest(e - _.x, t - _.y, l) ||
        _.skipMouseHandling ||
        (_.clickHandling && (r === FlashMouseEvent.CLICK || r === FlashMouseEvent.DOUBLE_CLICK))
      )
        continue;
      let u = this.getObjectId(_);
      if (f.includes(u)) {
        c = true;
        continue;
      }
      let p = _.tag;
      let m = this._mouseActiveObjects.get(u) ?? null;
      if (m != null && m.spriteTag !== p) {
        this.bufferMouseEvent(this.createMouseEvent(0, 0, 0, 0, FlashMouseEvent.ROLL_OUT, m.spriteTag, a, s, o, d), u);
      }
      let v =
        r === FlashMouseEvent.MOUSE_MOVE && (m == null || m.spriteTag !== p)
          ? this.createMouseEvent(e, t, e - _.x, t - _.y, FlashMouseEvent.ROLL_OVER, p, a, s, o, d)
          : this.createMouseEvent(e, t, e - _.x, t - _.y, r, p, a, s, o, d);
      v.spriteOffsetX = _.offsetRefX;
      v.spriteOffsetY = _.offsetRefY;
      if (m == null) {
        m = new ObjectMouseData();
        m.objectId = u;
        this._mouseActiveObjects.set(u, m);
      }
      m.spriteTag = p;
      if (r !== FlashMouseEvent.MOUSE_MOVE || e !== this._mouseOldX || t !== this._mouseOldY) {
        this.bufferMouseEvent(v, u);
      }
      f.push(u);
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
    this._mouseOldX = e;
    this._mouseOldY = t;
    return c;
  }
};
