var __E0t = 32;
var __JUe = 32;
var __mzr = 64;
var RoomSpriteCanvas = class RoomSpriteCanvas {
  constructor(container, canvasId, width, height, scale) {
    this.container = container;
    this._id = canvasId;
    this.master = new FlashSprite();
    this.master.mouseEnabled = false;
    this.display = new FlashSprite();
    this.display.name = "canvas";
    this.display.mouseEnabled = false;
    this.master.addChild(this.display);
    this.scene = new FlashSprite(new _icc2706bd3a1600());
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
      scale,
      new Vector3d(-135, 30, 0),
      new Vector3d(11, 11, 5),
      new Vector3d(-135, 0.5, 0),
    );
    this._bitmapDataCache = new BitmapDataCache(16, 32, 1);
    this._roomObjectCache = new RoomObjectCache(this.container?.roomObjectVariableAccurateZ ?? null);
    this.initialize(width, height);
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
  _r97bca2ae239703 = null;
  _r07ff0b6fea5e03 = null;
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
  _r5ddff3620d6704 = null;
  _roomSpriteCanvasRenderTimestamp = -1;
  _mouseOldX = -1e7;
  _mouseOldY = -1e7;
  _mouseCheckCount = 0;
  _mouseSpriteWasHit = false;
  _eventId = 0;
  activeSpriteCount = 0;
  _ra76ec92b6ff15e = false;
  _rcd6b7fdfbf0c13 = null;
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
    this._r07ff0b6fea5e03?.clear();
    this._r19a58d5c50fc69();
    this._useMask = useMask;
    if (useMask) {
      this.display.getPixiContainer().disableRenderGroup();
    }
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
  initialize(width, height) {
    this._canvasWidth = Math.max(1, width);
    this._canvasHeight = Math.max(1, height);
    this.ensureMaskSprite();
    this._zoomProxyDirty = true;
    this._canvasMaskSprite?.graphics.clear();
    this._canvasMaskSprite?.graphics.beginFill(0);
    this._canvasMaskSprite?.graphics.drawRect(0, 0, this._canvasWidth, this._canvasHeight);
    this.positionFpsCounterField();
  }
  dispose() {
    this._r07ff0b6fea5e03?.clear();
    this._r19a58d5c50fc69();
    this.cleanSprites(0, true);
    this._bitmapDataCache.dispose();
    this._roomObjectCache.dispose();
    this._eventCache.clear();
    this._mouseActiveObjects.clear();
    this._bitmapSpriteKeys.clear();
    for (let sprite of this._spritePool) this.cleanSprite(sprite, true);
    for (
      this._spritePool.length = 0,
        this._canvasHighlightFilter?.destroy(),
        this._canvasHighlightFilter = null,
        this._avatarHighlightFilter?.destroy(),
        this._avatarHighlightFilter = null,
        this._spriteCount = 0,
        this.disposeZoomProxyTexture(),
        this._sortableSprites.length = 0,
        this._r97bca2ae239703 = null,
        this._r07ff0b6fea5e03 = null,
        this._mouseListener = null,
        this.container = null,
        this._canvasGeometry.dispose(),
        this._fpsCounterField?.dispose(),
        this._fpsCounterField = null,
        this.display.mask = null;
      this.master.numChildren > 0;
    )
      this.master.removeChildAt(0);
    this.display.getPixiContainer().disableRenderGroup();
    this._canvasMaskSprite?.getPixiContainer().destroy({ children: true, context: true });
    this._canvasMaskSprite = null;
  }
  roomObjectRemoved(objectId) {
    this._ra76ec92b6ff15e = true;
    this._roomObjectCache.removeObjectCache(objectId);
    this._mouseActiveObjects.delete(objectId);
    if (objectId === this._highlightedObjectId) {
      this.setHighlightedObject(null, false);
    }
  }
  render(roomSpriteCanvasRenderTimestamp, forceRender = false) {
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
    this._rcd6b7fdfbf0c13?._rd9028921d6496d();
    this._rcd6b7fdfbf0c13 = null;
    let a = this.updateZoomProxy();
    if (a) {
      forceRender = true;
    }
    let s = this.display.x !== this._screenOffsetX || this.display.y !== this._screenOffsetY;
    let o = this._canvasWidth !== this._renderedWidth || this._canvasHeight !== this._renderedHeight;
    let d = this._r5ddff3620d6704 != null;
    if (
      s &&
      !forceRender &&
      !o &&
      this._r92783d270bd600() &&
      Math.abs(this.display.x - this._screenOffsetX) <= __JUe &&
      Math.abs(this.display.y - this._screenOffsetY) <= __JUe
    ) {
      let T = this._r5ddff3620d6704;
      if (
        T == null ||
        Math.abs(this._screenOffsetX - T.x) > T.margin ||
        Math.abs(this._screenOffsetY - T.y) > T.margin
      ) {
        let R = Math.floor(Math.min(this._canvasWidth, this._canvasHeight) / 8);
        let S = this.displayScale === 0.5 ? Math.max(__JUe, Math.min(__mzr, R)) : __JUe;
        this._r5ddff3620d6704 = { x: this._screenOffsetX, y: this._screenOffsetY, margin: S };
      }
    } else this._r5ddff3620d6704 = null;
    if (s || o || d) {
      this.display.x = this._screenOffsetX;
      this.display.y = this._screenOffsetY;
      forceRender = true;
    }
    let c = 0;
    let roomObjectCount = this.container.getRoomObjectCount();
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex = this.container.getRoomObjectWithIndex(i);
      if (roomObjectWithIndex == null) continue;
      let roomObjectIdWithIndex = this.container.getRoomObjectIdWithIndex(i);
      if (roomObjectIdWithIndex != null) {
        c += this.renderObject(
          roomObjectWithIndex,
          roomObjectIdWithIndex,
          roomSpriteCanvasRenderTimestamp,
          forceRender,
          c,
        );
      }
    }
    let l = this._sortableSprites.length > c;
    let _ = ((s && (!a || l)) || (d && l)) && this._spriteCount > 0;
    let u = false;
    if (this._sortableSprites.length > 0) {
      this._r97bca2ae239703 ??= new _id3a2e522182d52();
      let length = this._sortableSprites.length;
      let R = this._r97bca2ae239703.sort(this._sortableSprites, c);
      if (R != null && length === this.activeSpriteCount) {
        let pixiContainer = this.scene.getPixiContainer();
        let H = _;
        if (!_ && pixiContainer instanceof _icc2706bd3a1600 && !this._r3a50f9f38df3f8(R)) {
          H = pixiContainer._rb174feb223236e(this.scene, R);
        }
        u = H && this._ra76ec92b6ff15e && length - c >= __E0t;
      }
    }
    this._ra76ec92b6ff15e = false;
    if (_) {
      this._rd2581e8b8165c0(c);
    }
    let p = !l && (this._r97bca2ae239703?._r8e966bef0d8ff9 ?? 0) >= c / 2 && !_ && !s && c === this.activeSpriteCount;
    let m =
      c >= 2048 &&
      (p || u) &&
      !this._zoomProxyActive &&
      !this._noSpriteVisibilityChecking &&
      this._spriteRoomColor === 16777215 &&
      this._highlightedObjectId == null &&
      this._previousHighlightedObjectId == null &&
      !this._useMask &&
      !RoomEnterEffect.isVisualizationOn() &&
      this.display.getPixiContainer().renderGroup != null &&
      getApplicationRenderer()?.name !== "canvas";
    let v =
      c >= 4096 &&
      c === this.activeSpriteCount &&
      !l &&
      !forceRender &&
      !s &&
      !m &&
      this._r97bca2ae239703?._r8e966bef0d8ff9 === 0 &&
      (this.displayScale === 1 || this.displayScale === 0.5) &&
      this._r92783d270bd600() &&
      this._highlightedObjectId == null &&
      this._previousHighlightedObjectId == null &&
      !RoomEnterEffect.isVisualizationOn() &&
      this.display.getPixiContainer().renderGroup != null;
    if (!v) {
      this._r07ff0b6fea5e03?.clear();
    }
    let w = this._r07ff0b6fea5e03?._rb2b49fc2a555fd;
    let I = m ? this.scene.getDisplayChildren() : null;
    let C = 0;
    let hasBlendedSprites = false;
    for (let T = 0; T < c; T++) {
      let sortableSprite = this._sortableSprites[T];
      let S = w?.[T];
      if (S) {
        let sprite = sortableSprite.sprite;
        if (sprite && S._r634a4c933b6f5d(sprite.instanceId, sprite.updateId, sortableSprite.x, sortableSprite.y))
          continue;
        this._r07ff0b6fea5e03.clear();
      }
      if (I != null && T >= C && ((C = this._rf9c3ecbb536878(T, c)), C - T >= __E0t)) {
        this._rf52acc2995b088(I, T, C);
        T = C - 1;
        continue;
      }
      this.updateSprite(T, sortableSprite, _ || m);
      if (
        sortableSprite._re5281da1ca022a &&
        sortableSprite.sprite != null &&
        sortableSprite.sprite.blendMode !== BlendMode.NORMAL
      ) {
        hasBlendedSprites = true;
      }
    }
    this._previousHighlightedObjectId = this._highlightedObjectId;
    this.cleanSprites(c);
    if (hasBlendedSprites !== this._hasBlendedSprites) {
      this._hasBlendedSprites = hasBlendedSprites;
      this.updateZoomProxy();
    }
    if (v) {
      this._r07ff0b6fea5e03 ??= new SpriteOcclusion(this.scene.getPixiContainer());
      this._r07ff0b6fea5e03.update(
        this._sortableSprites,
        this.scene.getDisplayChildren(),
        Math.round(this._screenOffsetX / this.displayScale),
        Math.round(this._screenOffsetY / this.displayScale),
      );
    }
    this.renderZoomProxy(forceRender || c > 0);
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
  setScale(scale, pivot = null, destination = null, unused = false) {
    this.setTransform(Math.abs(scale), this._isFlipped, pivot, destination);
  }
  setFlip(isFlipped, pivot = null, destination = null) {
    this.setTransform(this._scale, isFlipped, pivot, destination);
  }
  setTransform(scale, isFlipped, pivot, destination) {
    if (this.master == null || this.display == null) return;
    let pivotPoint = pivot ?? new FlashPoint(this._canvasWidth / 2, this._canvasHeight / 2);
    let destinationPoint = destination ?? pivotPoint;
    let flashPoint = new FlashPoint(
      (pivotPoint.x - this._screenOffsetX) / this.displayScale,
      (pivotPoint.y - this._screenOffsetY) / this.displayScale,
    );
    this._scale = scale;
    this._isFlipped = isFlipped;
    this.screenOffsetX = destinationPoint.x - flashPoint.x * this.displayScale;
    this.screenOffsetY = destinationPoint.y - flashPoint.y * this.displayScale;
    this._zoomProxyDirty = true;
  }
  _r12fae71a61f48a(e) {
    for (let i = 0; i < this.activeSpriteCount; i++) {
      if (this._sortableSprites[i]?._re5281da1ca022a) continue;
      let sprite = this.getSprite(i);
      if (sprite?.visible) {
        e.push(sprite);
        sprite.visible = false;
      }
    }
  }
  _r4411d8617d75db(e, t, r) {
    this._r07ff0b6fea5e03?.clear();
    this._r19a58d5c50fc69();
    if (this._r5ddff3620d6704 == null) {
      e.draw(this.displayObject, t, null, null, null, r);
      return;
    }
    let a = [];
    try {
      this._r12fae71a61f48a(a);
      e.draw(this.displayObject, t, null, null, null, r);
    } finally {
      for (let s of a) s.visible = true;
    }
  }
  createSnapshotBitmap(fillColor = 0, fullCanvas = false, overrideResolver, noSpriteVisibilityChecking = false) {
    if (fullCanvas) return this.renderSnapshotBitmap(fillColor, true, noSpriteVisibilityChecking, overrideResolver);
    let scale = this._noSpriteVisibilityChecking;
    this._noSpriteVisibilityChecking = true;
    let screenOffsetX = this._scale;
    let screenOffsetY = this._screenOffsetX;
    let quality = this._screenOffsetY;
    let quality2 = this.display.stage?.quality ?? null;
    try {
      this.setScale(1);
      this._screenOffsetX = 0;
      this._screenOffsetY = 0;
      this._zoomProxyDirty = true;
      if (this.display.stage != null) {
        this.display.stage.quality = StageQuality.LOW;
      }
      this.render(-1, true);
      return this.renderSnapshotBitmap(fillColor, false, noSpriteVisibilityChecking, overrideResolver);
    } finally {
      this._noSpriteVisibilityChecking = scale;
      this.setScale(screenOffsetX);
      this._screenOffsetX = screenOffsetY;
      this._screenOffsetY = quality;
      this._zoomProxyDirty = true;
      if (this.display.stage != null && quality2 != null) {
        this.display.stage.quality = quality2;
      }
    }
  }
  renderSnapshotBitmap(fillColor, fullCanvas, overrideResolver, map) {
    this._r07ff0b6fea5e03?.clear();
    this._r19a58d5c50fc69();
    let hiddenSprites = new Map();
    let boundsSprites = [];
    let savedFilters = [];
    let savedTextures = [];
    let brightnessFilter = new Map();
    let hasDrawnSprite = null;
    let hasVisibleSprite = false;
    let needsBackdrop = false;
    try {
      for (let i = 0; i < this.activeSpriteCount; i++) {
        let sprite = this.getSprite(i);
        let sprite2 = this._sortableSprites[i]?.sprite;
        if (!sprite?.visible || sprite2 == null) continue;
        if (!this._sortableSprites[i]?._re5281da1ca022a) {
          boundsSprites.push(sprite);
          sprite.visible = false;
          continue;
        }
        let objectInfo = hiddenSprites.get(sprite.identifier);
        if (map && !objectInfo) {
          let roomObject = this.container?.getRoomObject(sprite.identifier);
          if (roomObject != null) {
            objectInfo = map(roomObject);
            hiddenSprites.set(sprite.identifier, objectInfo);
          }
        }
        if (
          objectInfo?.visibility === "hidden" ||
          sprite2.instanceId === objectInfo?.typingSpriteInstanceId ||
          (sprite2.spriteType === RoomObjectSpriteType.ROOM_PLANE && sprite2.skipMouseHandling)
        ) {
          boundsSprites.push(sprite);
          sprite.visible = false;
          continue;
        }
        let isVisible =
          objectInfo?.visibility !== "bounds" && sprite2.instanceId !== objectInfo?.shadowSpriteInstanceId;
        if (isVisible) {
          hasVisibleSprite = true;
          if (fillColor >>> 24 === 255 && sprite.blendMode !== BlendMode.NORMAL) {
            needsBackdrop = true;
          }
        } else {
          savedFilters.push(sprite);
        }
        if (
          objectInfo?.avatarImage &&
          (sprite2.spriteType === RoomObjectSpriteType.AVATAR || sprite2.spriteType === RoomObjectSpriteType.AVATAR_OWN)
        ) {
          brightnessFilter.set(sprite, sprite.nativeTexture);
          sprite.nativeTexture = objectInfo.avatarImage.texture;
        }
        let filters = sprite.filters;
        let isAdditive = isVisible && sprite.blendMode === BlendMode.ADD;
        if (!isAdditive && filters.length === 0) continue;
        let keptFilters = filters.filter(
          (filter) =>
            filter !== this._avatarHighlightFilter &&
            filter !== this._canvasHighlightFilter &&
            !objectInfo?.screenshotExcludedFilters?.includes(filter),
        );
        if (isAdditive) {
          hasDrawnSprite ??= createBrightnessToAlphaFilter();
          keptFilters.push(hasDrawnSprite);
        } else if (keptFilters.length === filters.length) continue;
        savedTextures.push({ sprite, filters });
        sprite.filters = keptFilters;
      }
      let localBounds = this.scene.getPixiContainer().getLocalBounds();
      let drawWidth = fullCanvas ? this._canvasWidth : Math.max(1, Math.ceil(localBounds.width));
      let drawHeight = fullCanvas ? this._canvasHeight : Math.max(1, Math.ceil(localBounds.height));
      let drawTransform = fullCanvas
        ? new FlashMatrix(this.displayScale, 0, 0, this.displayScale, this._screenOffsetX, this._screenOffsetY)
        : new FlashMatrix(1, 0, 0, 1, -localBounds.x, -localBounds.y);
      for (let sprite of savedFilters) sprite.visible = false;
      if (!hasVisibleSprite)
        return new BitmapData(overrideResolver ? 1 : drawWidth, overrideResolver ? 1 : drawHeight, true, fillColor);
      let draw = __name((target) => {
        target.draw(this.scene, drawTransform, null, null, null, fullCanvas && this._zoomProxyActive);
      }, "draw");
      let bitmapData = new BitmapData(drawWidth, drawHeight, true, overrideResolver ? 0 : fillColor);
      try {
        if (needsBackdrop && !overrideResolver) {
          this.drawWithBackdrop(bitmapData, fillColor, draw);
        } else {
          draw(bitmapData);
        }
        if (!overrideResolver) return bitmapData;
        let contentBounds = bitmapData.getColorBoundsRect(4278190080, 0, false);
        if (fillColor === 0 && contentBounds.width === drawWidth && contentBounds.height === drawHeight)
          return bitmapData;
        let bitmapData2 = new BitmapData(
          Math.max(1, contentBounds.width),
          Math.max(1, contentBounds.height),
          true,
          fillColor,
        );
        try {
          if (needsBackdrop && !contentBounds.isEmpty()) {
            drawTransform.tx -= contentBounds.x;
            drawTransform.ty -= contentBounds.y;
            this.drawWithBackdrop(bitmapData2, fillColor, draw);
          } else {
            bitmapData2.copyPixels(bitmapData, contentBounds, RoomSpriteCanvas.ZERO_POINT, null, null, fillColor !== 0);
          }
          bitmapData.dispose();
          return bitmapData2;
        } catch (error) {
          throw (bitmapData2.dispose(), error);
        }
      } catch (error) {
        throw (bitmapData.dispose(), error);
      }
    } finally {
      for (let sprite of boundsSprites) sprite.visible = true;
      for (let sprite of savedFilters) sprite.visible = true;
      for (let [sprite, texture] of brightnessFilter) sprite.nativeTexture = texture;
      for (let { sprite, filters: savedFilterList } of savedTextures) sprite.filters = savedFilterList;
      hasDrawnSprite?.destroy();
    }
  }
  drawWithBackdrop(bitmapData, fillColor, draw) {
    let localBounds = this.scene.getPixiContainer().getLocalBounds();
    let flashSprite = new FlashSprite();
    try {
      flashSprite.graphics.beginFill(fillColor);
      flashSprite.graphics.drawRect(localBounds.x, localBounds.y, localBounds.width, localBounds.height);
      flashSprite.graphics.endFill();
      this.scene.addChildAt(flashSprite, 0);
      draw(bitmapData);
    } finally {
      if (flashSprite.parent === this.scene) {
        this.scene.removeChild(flashSprite);
      }
      flashSprite.getPixiContainer().destroy({ children: true, context: true });
    }
  }
  skipSpriteVisibilityChecking() {
    this._noSpriteVisibilityChecking = true;
    this.render(-1, true);
  }
  resumeSpriteVisibilityChecking() {
    this._noSpriteVisibilityChecking = false;
  }
  handleMouseEvent(mouseX, mouseY, eventType, altKey, ctrlKey, shiftKey, buttonDown) {
    mouseX -= this._screenOffsetX;
    mouseY -= this._screenOffsetY;
    this._mouseLocation.x = mouseX / this.displayScale;
    this._mouseLocation.y = mouseY / this.displayScale;
    if (this._mouseCheckCount > 0 && eventType === FlashMouseEvent.MOUSE_MOVE) return this._mouseSpriteWasHit;
    this._eventId++;
    let clickHit = false;
    if (eventType === FlashMouseEvent.CLICK || eventType === FlashMouseEvent.DOUBLE_CLICK) {
      clickHit = this.checkMouseClickHits(
        mouseX / this.displayScale,
        mouseY / this.displayScale,
        eventType === FlashMouseEvent.DOUBLE_CLICK,
        altKey,
        ctrlKey,
        shiftKey,
        buttonDown,
      );
    }
    this._mouseSpriteWasHit =
      this.checkMouseHits(
        mouseX / this.displayScale,
        mouseY / this.displayScale,
        eventType,
        altKey,
        ctrlKey,
        shiftKey,
        buttonDown,
      ) || clickHit;
    this._mouseCheckCount++;
    return this._mouseSpriteWasHit;
  }
  getRoomObjectsAtPoint(canvasX, canvasY, tolerance) {
    let localX = (canvasX - this._screenOffsetX) / this.displayScale;
    let localY = (canvasY - this._screenOffsetY) / this.displayScale;
    let map = new Map();
    for (let i = this.activeSpriteCount - 1; i >= 0; i--) {
      if (!this._sortableSprites[i]?._re5281da1ca022a) continue;
      let sprite = this.getSprite(i);
      if (!sprite?.visible || sprite.skipMouseHandling) continue;
      let objectId = this.getObjectId(sprite);
      if (!map.has(objectId) && sprite.hitTestWithTolerance(localX - sprite.x, localY - sprite.y, tolerance)) {
        let roomObject = this.container?.getRoomObject(objectId);
        if (roomObject != null) {
          map.set(objectId, roomObject);
        }
      }
    }
    return [...map.values()];
  }
  setHighlightedObject(roomObject, highlightAvatarOnly) {
    this._highlightedObjectId =
      roomObject == null ? null : (this.container?.getRoomObjectIdentifier(roomObject) ?? null);
    this._highlightAvatarOnly = highlightAvatarOnly;
  }
  setRoomColor(spriteRoomColor) {
    if (spriteRoomColor !== this._spriteRoomColor) {
      this._r07ff0b6fea5e03?.clear();
      this._r19a58d5c50fc69();
      this._spriteRoomColor = spriteRoomColor;
      for (let i = 0; i < this.activeSpriteCount; i++) {
        let sprite = this.getSprite(i);
        if (sprite != null) {
          this.applyRoomColor(sprite, this._sortableSprites[i]);
        }
      }
      this._zoomProxyDirty = true;
    }
  }
  applyRoomColor(sprite, t) {
    let ignoresRoomColor = t.additional && sprite.tag === __aIe;
    let a = sprite.blendMode === BlendMode.ADD || sprite.blendMode === BlendMode.SCREEN;
    sprite.roomColor = ignoresRoomColor || a ? 16777215 : this._spriteRoomColor;
  }
  update() {
    this._mouseCheckCount = 0;
  }
  getId() {
    return this._id;
  }
  createMouseEvent(mouseX, mouseY, localX, localY, eventType, spriteTag, altKey, ctrlKey, shiftKey, buttonDown) {
    let screenX = mouseX - this._canvasWidth / 2;
    let screenY = mouseY - this._canvasHeight / 2;
    let canvasName = `canvas_${this._id}`;
    return new RoomSpriteMouseEvent(
      eventType,
      `${canvasName}_${this._eventId}`,
      canvasName,
      spriteTag,
      screenX,
      screenY,
      localX,
      localY,
      ctrlKey,
      altKey,
      shiftKey,
      buttonDown,
    );
  }
  bufferMouseEvent(roomSpriteMouseEvent, objectId) {
    this._eventCache.delete(objectId);
    this._eventCache.set(objectId, roomSpriteMouseEvent);
  }
  processMouseEvents() {
    if (this.container != null) {
      for (let [objectId, mouseEvent] of this._eventCache.entries()) {
        let roomObject = this.container.getRoomObject(objectId);
        if (roomObject == null) continue;
        if (this._mouseListener != null) {
          this._mouseListener.processRoomCanvasMouseEvent(mouseEvent, roomObject, this._canvasGeometry);
          continue;
        }
        roomObject.getMouseHandler()?.mouseEvent(mouseEvent, this._canvasGeometry);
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
    let useZoomProxy = this.shouldUseZoomProxy();
    let changed = false;
    if (this._zoomProxyActive !== useZoomProxy) {
      this._zoomProxyActive = useZoomProxy;
      this._zoomProxyDirty = true;
      changed = true;
    }
    let pixiContainer = this.display.getPixiContainer();
    if (!pixiContainer.renderGroup && this._r92783d270bd600()) {
      pixiContainer.enableRenderGroup();
    }
    if (this.display.scaleX !== this.displayScale || this.display.scaleY !== this.displayScale) {
      this.display.scaleX = this.displayScale;
      this.display.scaleY = this.displayScale;
      changed = true;
    }
    if (this.scene.scaleX !== 1 || this.scene.scaleY !== 1) {
      this.scene.scaleX = 1;
      this.scene.scaleY = 1;
      changed = true;
    }
    if (this.scene.visible === useZoomProxy) {
      this.scene.visible = !useZoomProxy;
      changed = true;
    }
    if (this._zoomProxy.visible !== useZoomProxy) {
      this._zoomProxy.visible = useZoomProxy;
      changed = true;
    }
    if (this._zoomProxy.scaleX !== 1 || this._zoomProxy.scaleY !== 1) {
      this._zoomProxy.scaleX = 1;
      this._zoomProxy.scaleY = 1;
      changed = true;
    }
    if (useZoomProxy) {
      let proxyX =
        Math.floor(
          Math.min(
            -this._screenOffsetX / this.displayScale,
            (this._canvasWidth - this._screenOffsetX) / this.displayScale,
          ),
        ) - 1;
      let proxyY =
        Math.floor(
          Math.min(
            -this._screenOffsetY / this.displayScale,
            (this._canvasHeight - this._screenOffsetY) / this.displayScale,
          ),
        ) - 1;
      if (this._zoomProxy.x !== proxyX || this._zoomProxy.y !== proxyY) {
        this._zoomProxy.x = proxyX;
        this._zoomProxy.y = proxyY;
        this._zoomProxyDirty = true;
        changed = true;
      }
      if (this.ensureZoomProxyTexture()) {
        changed = true;
      }
    } else if (this._zoomProxyTexture != null) {
      this.disposeZoomProxyTexture();
      changed = true;
    }
    return changed;
  }
  shouldUseZoomProxy() {
    return !this._hasBlendedSprites && this._scale > 0 && this._scale < 1 && getApplicationRenderer() != null;
  }
  ensureZoomProxyTexture() {
    let textureWidth = Math.ceil(this._canvasWidth / this._scale) + 3;
    let textureHeight = Math.ceil(this._canvasHeight / this._scale) + 3;
    return this._zoomProxyTexture != null &&
      this._zoomProxyTexture.width === textureWidth &&
      this._zoomProxyTexture.height === textureHeight
      ? false
      : (this.disposeZoomProxyTexture(),
        (this._zoomProxyTexture = createRenderTexture(textureWidth, textureHeight)),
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
  renderZoomProxy(contentChanged) {
    if (!this._zoomProxyActive || this._zoomProxyTexture == null || (!this._zoomProxyDirty && !contentChanged)) return;
    this._r19a58d5c50fc69();
    let visible = this.scene.visible;
    let r = this._r5ddff3620d6704 == null ? null : [];
    try {
      if (r) {
        this._r12fae71a61f48a(r);
      }
      this.scene.visible = true;
      let flashMatrix = new FlashMatrix(1, 0, 0, 1, -this._zoomProxy.x, -this._zoomProxy.y);
      if (renderDisplayObject(this.scene, this._zoomProxyTexture, true, flashMatrix)) {
        this._zoomProxyDirty = false;
      }
    } finally {
      this.scene.visible = visible;
      if (r) for (let a of r) a.visible = true;
    }
  }
  getRoomObjectCacheItem(objectId) {
    return this._roomObjectCache.getObjectCache(objectId);
  }
  renderObject(roomObject, objectId, time, forceUpdate, spriteOffset) {
    let visualization = roomObject.getVisualization();
    if (visualization == null) {
      this._roomObjectCache.removeObjectCache(objectId);
      return 0;
    }
    let roomObjectCacheItem = this.getRoomObjectCacheItem(objectId);
    roomObjectCacheItem.objectId = roomObject.getId();
    let location = roomObjectCacheItem.location;
    let sprites = roomObjectCacheItem.sprites;
    let screenLocation = location.getScreenLocation(roomObject, this._canvasGeometry);
    if (screenLocation == null) {
      this._roomObjectCache.removeObjectCache(objectId);
      return 0;
    }
    visualization.update(
      this._canvasGeometry,
      time,
      !sprites.isEmpty || forceUpdate,
      this._skipObjectUpdate && this._runningSlow,
    );
    if (location.locationChanged) {
      forceUpdate = true;
    }
    let b = sprites.needsUpdate(visualization.instanceId, visualization.updateId);
    if (!b && !forceUpdate) return sprites.spriteCount;
    let _ = this.displayScale === 0.5 ? this._r5ddff3620d6704 : null;
    let u = _ != null && !b && !location.locationChanged;
    let spriteCount = visualization.spriteCount;
    let additionalSprites = hasAdditionalSprites(visualization) ? visualization : null;
    let totalSpriteCount = spriteCount + (additionalSprites?.additionalSpriteCount ?? 0);
    let screenX = screenLocation.x;
    let screenY = screenLocation.y;
    let screenZ = screenLocation.z;
    screenZ += Math.abs(screenX) * 12e-8;
    let originX = screenX + Math.trunc(this._canvasWidth / 2);
    let originY = screenY + Math.trunc(this._canvasHeight / 2);
    let sortableCount = 0;
    for (let i = 0; i < totalSpriteCount; i++) {
      let roomObjectSprite =
        i < spriteCount ? visualization.getSprite(i) : additionalSprites.getAdditionalSprite(i - spriteCount);
      let asset = roomObjectSprite?.asset ?? null;
      let nativeTexture = roomObjectSprite?.nativeTexture ?? null;
      if (roomObjectSprite == null || !roomObjectSprite.visible || (asset == null && nativeTexture == null)) continue;
      let Q = sprites.getSprite(sortableCount);
      if (
        u &&
        Q != null &&
        Q._r1e757590655f38 === _ &&
        Q.sprite === roomObjectSprite &&
        Q._re0f33ef105bb9e === roomObjectSprite.updateId
      ) {
        Q._r0c0f240541ea59 = true;
        Q.z = screenZ + roomObjectSprite.relativeDepth + 37e-12 * spriteOffset;
        Q.additional = i >= spriteCount;
        sortableCount++;
        spriteOffset++;
        continue;
      }
      this.trackBitmapSprite(roomObject, objectId, roomObjectSprite);
      let width = roomObjectSprite.width;
      let height = roomObjectSprite.height;
      if (width <= 0 || height <= 0) continue;
      let spriteX = this.snapSpriteCoordinate(
        originX + roomObjectSprite.offsetX + (nativeTexture != null && roomObjectSprite.flipH ? width : 0),
        this._screenOffsetX,
      );
      let spriteY = this.snapSpriteCoordinate(
        originY + roomObjectSprite.offsetY + (nativeTexture != null && roomObjectSprite.flipV ? height : 0),
        this._screenOffsetY,
      );
      let displayX = spriteX + this._screenOffsetX;
      let displayY = spriteY + this._screenOffsetY;
      let boundsX = nativeTexture != null && roomObjectSprite.flipH ? displayX - width : displayX;
      let boundsY = nativeTexture != null && roomObjectSprite.flipV ? displayY - height : displayY;
      let noSpriteVisibilityChecking =
        this._noSpriteVisibilityChecking || this.rectangleVisible(boundsX, boundsY, width, height);
      if (!(
        !noSpriteVisibilityChecking &&
        (this._r5ddff3620d6704 == null ||
          !this.rectangleVisible(boundsX, boundsY, width, height, this._r5ddff3620d6704) ||
          roomObjectSprite.filters?.length)
      )) {
        if (Q == null) {
          Q = new SortableSprite();
          sprites.addSprite(Q);
          this._sortableSprites.push(Q);
          Q.name = objectId;
        }
        if (
          roomObjectSprite.spriteType === RoomObjectSpriteType.AVATAR ||
          roomObjectSprite.spriteType === RoomObjectSpriteType.AVATAR_OWN
        ) {
          roomObjectSprite.libraryAssetName = roomObject.getAvatarLibraryAssetName();
        }
        Q.x = spriteX;
        Q.y = spriteY;
        Q.z = screenZ + roomObjectSprite.relativeDepth + 37e-12 * spriteOffset;
        Q.sprite = roomObjectSprite;
        Q.additional = i >= spriteCount;
        Q._re5281da1ca022a = noSpriteVisibilityChecking;
        Q._r0c0f240541ea59 = false;
        Q._re0f33ef105bb9e = roomObjectSprite.updateId;
        if (nativeTexture != null) {
          let orig = nativeTexture.orig ?? nativeTexture;
          let Le = Math.abs(roomObjectSprite.renderScale);
          Q._r630dcb40a9f136 = (Math.round(orig.width) + 1) * Le;
          Q._r76b8ab45aae236 = (Math.round(orig.height) + 1) * Le;
        } else Q._r630dcb40a9f136 = Q._r76b8ab45aae236 = 1 / 0;
        Q._r1e757590655f38 = null;
        if (
          _ != null &&
          noSpriteVisibilityChecking &&
          roomObjectSprite.spriteType !== RoomObjectSpriteType.AVATAR &&
          roomObjectSprite.spriteType !== RoomObjectSpriteType.AVATAR_OWN
        ) {
          let Pe = (boundsX - this._screenOffsetX) * 0.5 + _.x;
          let Le = (boundsY - this._screenOffsetY) * 0.5 + _.y;
          if (
            Pe + width * 0.5 > _.margin &&
            Pe < this._canvasWidth - _.margin &&
            Le + height * 0.5 > _.margin &&
            Le < this._canvasHeight - _.margin
          ) {
            Q._r1e757590655f38 = _;
          }
        }
        sortableCount++;
        spriteOffset++;
      }
    }
    sprites.setSpriteCount(sortableCount);
    return sortableCount;
  }
  snapSpriteCoordinate(coordinate, screenOffset) {
    return this._scale === 0.5
      ? coordinate
      : (Math.round(screenOffset + coordinate * this.displayScale) - screenOffset) / this.displayScale;
  }
  _r92783d270bd600() {
    let applicationRenderer = getApplicationRenderer();
    return (
      applicationRenderer != null &&
      applicationRenderer.name !== "canvas" &&
      this._canvasWidth === applicationRenderer.screen.width &&
      this._canvasHeight === applicationRenderer.screen.height &&
      !this._useMask &&
      !this._zoomProxyActive &&
      !this._noSpriteVisibilityChecking
    );
  }
  rectangleVisible(x, y, width, height, s) {
    if (this.displayScale !== 1) {
      x = (x - this._screenOffsetX) * this.displayScale + this._screenOffsetX;
      y = (y - this._screenOffsetY) * this.displayScale + this._screenOffsetY;
      width *= this.displayScale;
      height *= this.displayScale;
      if (width < 0) {
        x += width;
        width = -width;
      }
      if (height < 0) {
        y += height;
        height = -height;
      }
    }
    return s != null
      ? ((x += s.x - this._screenOffsetX),
        (y += s.y - this._screenOffsetY),
        x < this._canvasWidth + s.margin &&
          x + width >= -s.margin &&
          y < this._canvasHeight + s.margin &&
          y + height >= -s.margin)
      : x < this._canvasWidth && x + width >= 0 && y < this._canvasHeight && y + height >= 0;
  }
  calculateUpdateInterval(timestamp) {
    if (this._roomSpriteCanvasRenderTimestamp <= 0) return;
    let interval = timestamp - this._roomSpriteCanvasRenderTimestamp;
    if (
      !(interval <= 0) &&
      (interval > RoomSpriteCanvas.SLOW_FRAME_UPDATE_INTERVAL * 3 && (this._haltedInterval = interval),
      !(interval > RoomSpriteCanvas.MAXIMUM_VALID_FRAME_UPDATE_INTERVAL) &&
        (this._renderedFrameCount++,
        !(this._renderedFrameCount <= RoomSpriteCanvas.SKIP_FRAME_COUNT_FOR_UPDATE_INTERVAL) &&
          (this._updateIntervalSampleCount++,
          (this._updateIntervalSum += interval),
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
        let updateFps = (1e3 / this._averageUpdateInterval).toFixed(1);
        let renderDuration = this._averageRenderDuration < 1 ? "<1.0" : this._averageRenderDuration.toFixed(1);
        let fpsText =
          this._pingMs >= 0
            ? `ping: ${this._pingMs}ms
`
            : "";
        let host = RendererSettings.host;
        fpsText += `render fps: ${host == null ? "unavailable" : host.renderFps.toFixed(1)}`;
        fpsText += `
room update fps: ${updateFps}
room update time: ${renderDuration}ms`;
        fpsText += `
graphics: ${host == null ? "unavailable" : rendererBackendLabels[host.backend]}`;
        let rendererName = host?.rendererName;
        if (rendererName != null) {
          fpsText += `
renderer: ${rendererName.length > 56 ? `${rendererName.slice(0, 53)}...` : rendererName}`;
        }
        if (this._haltedInterval > 0) {
          fpsText += `
halted ${this._haltedInterval}ms`;
        }
        this.ensureFpsCounterField().text = fpsText;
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
  drawLightMask(target, lightLevels) {
    if (target instanceof BitmapData) {
      target.fillRect(target.rect, 4278190080);
    }
    let colorTransform = new ColorTransform(0, 0, 0);
    let flashMatrix = new FlashMatrix();
    let display = this.display;
    for (let i = 0; i < this.activeSpriteCount; i++) {
      if (this._r5ddff3620d6704 != null && !this._sortableSprites[i]?._re5281da1ca022a) continue;
      let sprite = this.getSprite(i);
      if (!sprite?.visible || sprite.alpha === 0 || sprite.blendMode === BlendMode.ADD) continue;
      let roomObject = this.container?.getRoomObject(sprite.identifier);
      let lightLevel = roomObject == null ? 0 : (lightLevels.get(roomObject) ?? 0);
      flashMatrix.a = sprite.scaleX * display.scaleX;
      flashMatrix.d = sprite.scaleY * display.scaleY;
      flashMatrix.tx = display.x + sprite.x * display.scaleX;
      flashMatrix.ty = display.y + sprite.y * display.scaleY;
      let nativeTexture = sprite.nativeTexture;
      let lightOffset = Math.round(lightLevel * 255);
      if (target instanceof LightMaskRenderer) {
        let texture = nativeTexture ?? sprite.bitmapData?.texture;
        if (texture != null) {
          target.add(texture, lightOffset, sprite.alpha, flashMatrix);
        }
        continue;
      }
      colorTransform.redOffset = colorTransform.greenOffset = colorTransform.blueOffset = lightOffset;
      colorTransform.alphaMultiplier = sprite.alpha;
      let bitmapData = sprite.bitmapData ?? (nativeTexture == null ? null : BitmapData.fromTexture(nativeTexture));
      if (bitmapData != null)
        try {
          target.draw(bitmapData, flashMatrix, colorTransform);
        } finally {
          if (bitmapData !== sprite.bitmapData) {
            bitmapData.dispose();
          }
        }
    }
  }
  getSprite(index) {
    if (index < 0 || index >= this._spriteCount || index >= this.scene.numChildren) return null;
    let t = this.scene.getChildAt(index);
    t._r35ef982874d5a6();
    return t;
  }
  _rf9c3ecbb536878(e, t) {
    let sprite = this._sortableSprites[e].sprite?.nativeTexture?.source;
    if (sprite == null) return e;
    let a = e;
    for (; a < t; a++) {
      let sprite2 = this._sortableSprites[a].sprite;
      let nativeTexture = sprite2?.nativeTexture;
      if (
        !sprite2?.visible ||
        !nativeTexture ||
        nativeTexture.source !== sprite ||
        nativeTexture.dynamic ||
        nativeTexture.destroyed ||
        sprite2.asset != null ||
        sprite2.varyingDepth ||
        sprite2.spriteType !== RoomObjectSpriteType.DEFAULT ||
        sprite2.blendMode !== BlendMode.NORMAL ||
        sprite2.filters != null ||
        sprite2.renderScale !== 1 ||
        sprite2.flipH ||
        sprite2.flipV ||
        (sprite2.color & 16777215) !== 16777215
      )
        break;
    }
    return a;
  }
  _ra533024d2ca551(e) {
    return (
      e.visible &&
      !e.varyingDepth &&
      e.bitmapData == null &&
      e.filters.length === 0 &&
      e.blendMode === BlendMode.NORMAL &&
      e.tintColor === 16777215 &&
      e.scaleX === 1 &&
      e.scaleY === 1
    );
  }
  _rf52acc2995b088(e, t, r) {
    for (let i = t; i < r; i++) {
      let s = this._sortableSprites[i];
      let sprite = s.sprite;
      let d = e[i];
      if (!d.nativeTexture?.source || (d._r5207cca4498fba < 0 && !this._ra533024d2ca551(d))) {
        this.updateSprite(i, s, true);
        d = e[i];
      } else {
        if (d.needsUpdate(sprite.instanceId, sprite.updateId)) {
          this._r44580a8ba62ab8(d, s, sprite);
          d.nativeTexture = sprite.nativeTexture;
          d.offsetRefX = sprite.offsetX;
          d.offsetRefY = sprite.offsetY;
        }
      }
      d._rc697d0c51b56de = s.x;
      d._red1fd58a63505f = s.y;
      d._r5207cca4498fba = sprite.alpha;
    }
    this._rcd6b7fdfbf0c13 ??= this.scene.getPixiContainer();
    this._rcd6b7fdfbf0c13._r424f7ab7685e60(e, t, r);
  }
  _r19a58d5c50fc69() {
    if (this._rcd6b7fdfbf0c13 != null) {
      this._rcd6b7fdfbf0c13._rd9028921d6496d();
      this._rcd6b7fdfbf0c13 = null;
      for (let e of this.scene.getDisplayChildren()) e._r35ef982874d5a6();
    }
  }
  _r3a50f9f38df3f8(e) {
    let t = -1;
    for (let i = 0; i < e.length; i++) {
      let a = e[i];
      for (let j = t + 1; j < a; j++) if (this.getSprite(j)?.varyingDepth) return true;
      t = a;
    }
    return false;
  }
  _rd2581e8b8165c0(e) {
    for (; this._spriteCount < e;) {
      this.scene.addChild(this._rd45b81c7260c8e());
      this._spriteCount++;
    }
    let displayChildren = this.scene.getDisplayChildren();
    let r;
    for (let i = 0; i < this.activeSpriteCount; i++) {
      let s = displayChildren[i]._r32950ecbbb4f2f;
      if (s !== this._sortableSprites[i]?.sprite?.instanceId) {
        r ??= new Map();
        r.set(s, i);
      }
    }
    if (r != null)
      for (let a = 0; a < e; a++) {
        let sprite = this._sortableSprites[a]?.sprite;
        let o = displayChildren[a];
        if (sprite == null || o._r32950ecbbb4f2f === sprite.instanceId) continue;
        let d = r.get(sprite.instanceId);
        if (!(d == null || displayChildren[d]._r32950ecbbb4f2f !== sprite.instanceId)) {
          if (d === a + 1 && this._r3bd2e521b25695(sprite, o, a + 1)) {
            a++;
            continue;
          }
          this.scene.swapChildrenAt(d, a);
          r.set(o._r32950ecbbb4f2f, d);
        }
      }
  }
  _r3bd2e521b25695(e, t, r) {
    let sprite = this._sortableSprites[r]?.sprite;
    return sprite == null ||
      t._r32950ecbbb4f2f !== sprite.instanceId ||
      e.varyingDepth ||
      sprite.varyingDepth ||
      e.blendMode !== BlendMode.NORMAL ||
      sprite.blendMode !== BlendMode.NORMAL
      ? false
      : e.nativeTexture != null
        ? e.nativeTexture.source === sprite.nativeTexture?.source
        : (e.spriteType === RoomObjectSpriteType.AVATAR || e.spriteType === RoomObjectSpriteType.AVATAR_OWN) &&
          (sprite.spriteType === RoomObjectSpriteType.AVATAR || sprite.spriteType === RoomObjectSpriteType.AVATAR_OWN);
  }
  _rd45b81c7260c8e() {
    let e = this._spritePool.pop() ?? new ExtendedSprite();
    e.smoothing = false;
    e._pixelSnapping = "always";
    return e;
  }
  createSprite(e, index = -1) {
    let sprite = e.sprite;
    if (sprite == null) return;
    let a = this._rd45b81c7260c8e();
    a.x = e.x;
    a.y = e.y;
    a.offsetRefX = sprite.offsetX;
    a.offsetRefY = sprite.offsetY;
    this._r44580a8ba62ab8(a, e, sprite);
    a.alpha = sprite.alpha / 255;
    a.blendMode = sprite.blendMode;
    this.applyRoomColor(a, e);
    this.updateSpriteFilters(a, e, sprite);
    a.varyingDepth = sprite.varyingDepth;
    a.visible = sprite.visible;
    this.updateSpriteBitmap(a, sprite);
    this.updateEnterRoomEffect(a, sprite, RoomEnterEffect.isVisualizationOn());
    if (index < 0 || index >= this._spriteCount) {
      this.scene.addChild(a);
    } else {
      this.scene.addChildAt(a, index);
    }
    this._spriteCount++;
    this.activeSpriteCount++;
    this._zoomProxyDirty = true;
  }
  _r44580a8ba62ab8(e, t, r) {
    e._r32950ecbbb4f2f = r.instanceId;
    e.identifier = t.name;
    e.alphaTolerance = r.alphaTolerance;
    e.tag = r.tag;
    e.clickHandling = r.clickHandling;
    e.skipMouseHandling = r.skipMouseHandling;
  }
  updateSprite(index, sortableSprite, r) {
    if (index >= this._spriteCount) {
      this.createSprite(sortableSprite);
      return true;
    }
    let sprite = sortableSprite.sprite;
    if (sprite == null) return false;
    let displaySprite = this.getSprite(index);
    if (displaySprite == null) return false;
    let o = displaySprite.nativeTexture != null && displaySprite.nativeTexture.source == null;
    if (o && (sprite.nativeTexture == null || sprite.nativeTexture.source != null)) {
      this._r07ff0b6fea5e03?.clear();
      this.scene.removeChildAt(index);
      this._spriteCount--;
      this.cleanSprite(displaySprite, true);
      this.createSprite(sortableSprite, index);
      return true;
    }
    if (displaySprite.varyingDepth !== sprite.varyingDepth && !r) {
      this._r07ff0b6fea5e03?.clear();
      if (displaySprite.varyingDepth && !sprite.varyingDepth) {
        this.scene.removeChildAt(index);
        this._spriteCount--;
        displaySprite._ra42745e9049ea3();
        this._spritePool.push(displaySprite);
        this._zoomProxyDirty = true;
        return this.updateSprite(index, sortableSprite, r);
      }
      if (this.activeSpriteCount < this._spriteCount) {
        let _ = this.scene.getChildAt(this._spriteCount - 1);
        this.scene.setChildIndex(_, index);
        this.activeSpriteCount++;
        return this.updateSprite(index, sortableSprite, true);
      }
      this.createSprite(sortableSprite, index);
      return true;
    }
    let enterEffectOn = RoomEnterEffect.isVisualizationOn();
    let spriteChanged = false;
    let contentChanged = o || displaySprite.needsUpdate(sprite.instanceId, sprite.updateId) || enterEffectOn;
    if (contentChanged) {
      this._r44580a8ba62ab8(displaySprite, sortableSprite, sprite);
      let _ = sprite.alpha / 255;
      if (displaySprite.alpha !== _) {
        displaySprite.alpha = _;
      }
      displaySprite.varyingDepth = sprite.varyingDepth;
      displaySprite.blendMode = sprite.blendMode;
      this.applyRoomColor(displaySprite, sortableSprite);
      this.updateSpriteBitmap(displaySprite, sprite);
      this.updateEnterRoomEffect(displaySprite, sprite, enterEffectOn);
      spriteChanged = true;
    }
    let highlightChanged =
      this._highlightedObjectId !== this._previousHighlightedObjectId &&
      (displaySprite.identifier === this._highlightedObjectId ||
        displaySprite.identifier === this._previousHighlightedObjectId);
    if (contentChanged || highlightChanged) {
      this.updateSpriteFilters(displaySprite, sortableSprite, sprite);
      spriteChanged = true;
    } else if (sortableSprite._r0c0f240541ea59 && displaySprite._r32950ecbbb4f2f === sprite.instanceId) return true;
    if (displaySprite.visible !== sprite.visible) {
      displaySprite.visible = sprite.visible;
      spriteChanged = true;
    }
    let position = displaySprite.getPixiContainer().position;
    if (position.x !== sortableSprite.x || position.y !== sortableSprite.y) {
      position.set(sortableSprite.x, sortableSprite.y);
      spriteChanged = true;
    }
    if (displaySprite.offsetRefX !== sprite.offsetX || displaySprite.offsetRefY !== sprite.offsetY) {
      displaySprite.offsetRefX = sprite.offsetX;
      displaySprite.offsetRefY = sprite.offsetY;
      spriteChanged = true;
    }
    if (spriteChanged) {
      this._r07ff0b6fea5e03?._r378fc6891d03b5(sprite);
      this._zoomProxyDirty = true;
    }
    return true;
  }
  updateSpriteFilters(extendedSprite, sortableSprite, roomObjectSprite) {
    let highlightFilter = null;
    if (
      this._highlightedObjectId === sortableSprite.name &&
      !sortableSprite.additional &&
      roomObjectSprite.blendMode === BlendMode.NORMAL
    ) {
      if (this._highlightAvatarOnly) {
        if (
          roomObjectSprite.spriteType === RoomObjectSpriteType.AVATAR ||
          roomObjectSprite.spriteType === RoomObjectSpriteType.AVATAR_OWN
        ) {
          this._avatarHighlightFilter ??= createColorMatrixRenderFilter([
            ...RoomSpriteCanvas.HIGHLIGHT_COLOR_MATRIX,
            0,
            0,
            0,
            0.8,
            0,
          ]);
          highlightFilter = this._avatarHighlightFilter;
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
        highlightFilter = this._canvasHighlightFilter;
      }
    }
    if (highlightFilter == null && roomObjectSprite.filters == null && extendedSprite.filters.length === 0) return;
    let filters = roomObjectSprite.filters ?? [];
    extendedSprite.filters = highlightFilter == null ? filters : [...filters, highlightFilter];
  }
  updateEnterRoomEffect(extendedSprite, roomObjectSprite, visualizationOn) {
    if (!(!visualizationOn || (extendedSprite.bitmapData == null && extendedSprite.nativeTexture == null)))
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
  cleanSprites(activeSpriteCount, disposeSprites = false) {
    if (activeSpriteCount < 0) {
      activeSpriteCount = 0;
    }
    let r = disposeSprites ? this._spriteCount : this.activeSpriteCount;
    if (activeSpriteCount < r) {
      for (let i = r - 1; i >= activeSpriteCount; i--) {
        let sprite = this.getSprite(i);
        if (sprite != null) {
          this.cleanSprite(sprite, disposeSprites);
        }
      }
      this._zoomProxyDirty = true;
    }
    this.activeSpriteCount = activeSpriteCount;
  }
  cleanSprite(extendedSprite, disposeSprite) {
    extendedSprite._r32950ecbbb4f2f = -1;
    if (extendedSprite.filters.length > 0) {
      extendedSprite.filters = [];
    }
    if (disposeSprite) {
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
  updateSpriteBitmap(extendedSprite, roomObjectSprite) {
    if (roomObjectSprite.nativeTexture != null) {
      if (extendedSprite.bitmapData !== roomObjectSprite.asset) {
        extendedSprite.bitmapData = roomObjectSprite.asset;
      }
      extendedSprite.nativeTexture = roomObjectSprite.nativeTexture;
      extendedSprite.tintColor = roomObjectSprite.color;
      extendedSprite.scaleX = roomObjectSprite.flipH ? -roomObjectSprite.renderScale : roomObjectSprite.renderScale;
      extendedSprite.scaleY = roomObjectSprite.flipV ? -roomObjectSprite.renderScale : roomObjectSprite.renderScale;
      return;
    }
    extendedSprite.nativeTexture = null;
    extendedSprite.tintColor = 16777215;
    extendedSprite.scaleX = roomObjectSprite.renderScale;
    extendedSprite.scaleY = roomObjectSprite.renderScale;
    let bitmapData = this.getBitmapData(
      roomObjectSprite.asset,
      roomObjectSprite.assetName,
      roomObjectSprite.flipH,
      roomObjectSprite.flipV,
      roomObjectSprite.color,
    );
    if (extendedSprite.bitmapData !== bitmapData) {
      extendedSprite.bitmapData = bitmapData;
    }
  }
  trackBitmapSprite(roomObject, objectId, roomObjectSprite) {
    if (
      roomObjectSprite.nativeTexture != null ||
      roomObjectSprite.asset == null ||
      roomObjectSprite.spriteType !== RoomObjectSpriteType.DEFAULT
    )
      return;
    let spriteKey = `${objectId}:${roomObject.getId()}:${roomObject.getType()}`;
    if (!this._bitmapSpriteKeys.has(spriteKey)) {
      this._bitmapSpriteKeys.add(spriteKey);
    }
  }
  getBitmapData(bitmapData, assetName, flipH, flipV, color) {
    if (bitmapData == null) return null;
    color &= 16777215;
    if (!flipH && !flipV && color === 16777215) return bitmapData;
    if (flipH || flipV) {
      let flippedBitmapData = this.getFlippedBitmapData(bitmapData, assetName, true, flipH, flipV);
      return flippedBitmapData != null && color !== 16777215
        ? this.getColoredBitmapData(flippedBitmapData, "", color, true)
        : flippedBitmapData;
    }
    return this.getColoredBitmapData(bitmapData, assetName, color, true);
  }
  getFlippedBitmapData(bitmapData, assetName, createIfMissing = false, flipH = true, flipV = false) {
    let cacheKey = `${assetName}${flipH ? " FH" : ""}${flipV ? " FV" : ""}`;
    let flippedBitmapData = assetName.length > 0 ? this._bitmapDataCache.getBitmapData(cacheKey) : null;
    if (flippedBitmapData != null || !createIfMissing) return flippedBitmapData;
    try {
      flippedBitmapData = new ExtendedBitmapData(bitmapData.width, bitmapData.height, true, 16777215);
    } catch {
      flippedBitmapData = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    let flashMatrix = new FlashMatrix();
    if (flipH) {
      flashMatrix.scale(-1, 1);
      flashMatrix.translate(bitmapData.width, 0);
    }
    if (flipV) {
      flashMatrix.scale(1, -1);
      flashMatrix.translate(0, bitmapData.height);
    }
    flippedBitmapData.draw(bitmapData, flashMatrix);
    if (assetName.length > 0) {
      this._bitmapDataCache.addBitmapData(cacheKey, flippedBitmapData);
    }
    return flippedBitmapData;
  }
  getColoredBitmapData(bitmapData, assetName, color, createIfMissing = false) {
    let cacheKey = `${assetName} ${color}`;
    let coloredBitmapData = assetName.length > 0 ? this._bitmapDataCache.getBitmapData(cacheKey) : null;
    if (coloredBitmapData != null || !createIfMissing) return coloredBitmapData;
    let red = (color >> 16) & 255;
    let green = (color >> 8) & 255;
    let blue = color & 255;
    try {
      coloredBitmapData = new ExtendedBitmapData(bitmapData.width, bitmapData.height, true, 16777215);
      coloredBitmapData.copyPixels(bitmapData, bitmapData.rect, RoomSpriteCanvas.ZERO_POINT);
    } catch {
      coloredBitmapData = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    this._colorTransform.redMultiplier = red / 255;
    this._colorTransform.greenMultiplier = green / 255;
    this._colorTransform.blueMultiplier = blue / 255;
    coloredBitmapData.colorTransform(coloredBitmapData.rect, this._colorTransform);
    if (assetName.length > 0) {
      this._bitmapDataCache.addBitmapData(cacheKey, coloredBitmapData);
    }
    return coloredBitmapData;
  }
  checkMouseClickHits(
    canvasX,
    canvasY,
    isDoubleClick,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
    buttonDown = false,
  ) {
    let hit = false;
    let hitObjectIds = [];
    let eventType = isDoubleClick ? FlashMouseEvent.DOUBLE_CLICK : FlashMouseEvent.CLICK;
    for (let i = this.activeSpriteCount - 1; i >= 0; i--) {
      if (!this._sortableSprites[i]?._r8b6d93cf3266be(canvasX, canvasY)) continue;
      let sprite = this.getSprite(i);
      if (!(!sprite?.visible || !sprite.clickHandling) && sprite.hitTest(canvasX - sprite.x, canvasY - sprite.y)) {
        let objectId = this.getObjectId(sprite);
        if (!hitObjectIds.includes(objectId)) {
          let mouseEvent = this.createMouseEvent(
            canvasX,
            canvasY,
            canvasX - sprite.x,
            canvasY - sprite.y,
            eventType,
            sprite.tag,
            altKey,
            ctrlKey,
            shiftKey,
            buttonDown,
          );
          this.bufferMouseEvent(mouseEvent, objectId);
          hitObjectIds.push(objectId);
        }
        hit = true;
      }
    }
    this.processMouseEvents();
    return hit;
  }
  checkMouseHits(
    mouseOldX,
    mouseOldY,
    eventType,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
    buttonDown = false,
  ) {
    let hit = false;
    let hitObjectIds = [];
    let checkHitMask = true;
    for (let i = this.activeSpriteCount - 1; i >= 0; i--) {
      if (!this._sortableSprites[i]?._r8b6d93cf3266be(mouseOldX, mouseOldY)) continue;
      let sprite = this.getSprite(i);
      if (
        !sprite?.visible ||
        !sprite.hitTest(mouseOldX - sprite.x, mouseOldY - sprite.y, checkHitMask) ||
        sprite.skipMouseHandling ||
        (sprite.clickHandling && (eventType === FlashMouseEvent.CLICK || eventType === FlashMouseEvent.DOUBLE_CLICK))
      )
        continue;
      let objectId = this.getObjectId(sprite);
      if (hitObjectIds.includes(objectId)) {
        hit = true;
        continue;
      }
      let tag = sprite.tag;
      let mouseData = this._mouseActiveObjects.get(objectId) ?? null;
      if (mouseData != null && mouseData.spriteTag !== tag) {
        this.bufferMouseEvent(
          this.createMouseEvent(
            0,
            0,
            0,
            0,
            FlashMouseEvent.ROLL_OUT,
            mouseData.spriteTag,
            altKey,
            ctrlKey,
            shiftKey,
            buttonDown,
          ),
          objectId,
        );
      }
      let mouseEvent =
        eventType === FlashMouseEvent.MOUSE_MOVE && (mouseData == null || mouseData.spriteTag !== tag)
          ? this.createMouseEvent(
              mouseOldX,
              mouseOldY,
              mouseOldX - sprite.x,
              mouseOldY - sprite.y,
              FlashMouseEvent.ROLL_OVER,
              tag,
              altKey,
              ctrlKey,
              shiftKey,
              buttonDown,
            )
          : this.createMouseEvent(
              mouseOldX,
              mouseOldY,
              mouseOldX - sprite.x,
              mouseOldY - sprite.y,
              eventType,
              tag,
              altKey,
              ctrlKey,
              shiftKey,
              buttonDown,
            );
      mouseEvent.spriteOffsetX = sprite.offsetRefX;
      mouseEvent.spriteOffsetY = sprite.offsetRefY;
      if (mouseData == null) {
        mouseData = new ObjectMouseData();
        mouseData.objectId = objectId;
        this._mouseActiveObjects.set(objectId, mouseData);
      }
      mouseData.spriteTag = tag;
      if (eventType !== FlashMouseEvent.MOUSE_MOVE || mouseOldX !== this._mouseOldX || mouseOldY !== this._mouseOldY) {
        this.bufferMouseEvent(mouseEvent, objectId);
      }
      hitObjectIds.push(objectId);
      hit = true;
    }
    for (let activeObjectId of [...this._mouseActiveObjects.keys()]) {
      if (hitObjectIds.includes(activeObjectId)) continue;
      let activeMouseData = this._mouseActiveObjects.get(activeObjectId) ?? null;
      if (activeMouseData != null) {
        this._mouseActiveObjects.delete(activeObjectId);
        this.bufferMouseEvent(
          this.createMouseEvent(
            0,
            0,
            0,
            0,
            FlashMouseEvent.ROLL_OUT,
            activeMouseData.spriteTag,
            altKey,
            ctrlKey,
            shiftKey,
            buttonDown,
          ),
          activeObjectId,
        );
      }
    }
    this.processMouseEvents();
    this._mouseOldX = mouseOldX;
    this._mouseOldY = mouseOldY;
    return hit;
  }
};
