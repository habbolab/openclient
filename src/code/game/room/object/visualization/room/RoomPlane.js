var RoomPlane = class RoomPlane {
  constructor(
    e,
    t,
    r,
    a,
    type,
    useMask,
    d,
    randomSeed,
    textureOffsetX = 0,
    textureOffsetY = 0,
    textureMaxX = 0,
    textureMaxY = 0,
  ) {
    this._type = type;
    this._useMask = useMask;
    this._randomSeed = randomSeed;
    this._textureOffsetX = textureOffsetX;
    this._textureOffsetY = textureOffsetY;
    this._textureMaxX = textureMaxX;
    this._textureMaxY = textureMaxY;
    this._planeOrigin.assign(e);
    this._planeLocation.assign(t);
    this._leftSide.assign(r);
    this._rightSide.assign(a);
    let u = Vector3d.crossProduct(this._leftSide, this._rightSide);
    if (u != null) {
      this._normal.assign(u);
      if (this._normal.length > 0) {
        this._normal.mul(1 / this._normal.length);
      }
    }
    if (d != null)
      for (let p of d) {
        if (p == null) continue;
        let vector3d = new Vector3d();
        vector3d.assign(p);
        this._secondaryNormals.push(vector3d);
      }
  }
  static {
    __name(this, "RoomPlane");
  }
  static ZERO_POINT = new FlashPoint();
  static _sharedTextureInfos = new WeakMap();
  static TYPE_UNDEFINED = 0;
  static TYPE_WALL = 1;
  static TYPE_FLOOR = 2;
  static TYPE_LANDSCAPE = 3;
  static _uniqueIdCounter = 1;
  _isDisposed = false;
  _planeOrigin = new Vector3d();
  _planeLocation = new Vector3d();
  _leftSide = new Vector3d();
  _rightSide = new Vector3d();
  _normal = new Vector3d();
  _secondaryNormals = [];
  _geometryUpdateId = -1;
  _isVisible = false;
  _cachedBitmapData = null;
  _planeRenderTexture = null;
  _maskTexture = null;
  _maskScratchTexture = null;
  _retiredTextures = [];
  _hasTexture = true;
  _offset = new FlashPoint();
  _relativeDepth = 0;
  _color = 0;
  _rasterizer = null;
  _maskManager = null;
  _id = null;
  _uniqueId = RoomPlane._uniqueIdCounter++;
  _textures = new HabboMap();
  _activeTexture = null;
  _bitmapMasks = [];
  _rectangleMasks = [];
  _maskChanged = false;
  _bitmapMasksOld = [];
  _rectangleMasksOld = [];
  _cornerA = new Vector3d();
  _cornerB = new Vector3d();
  _cornerC = new Vector3d();
  _cornerD = new Vector3d();
  _widthValue = 0;
  _heightValue = 0;
  _canBeVisible = true;
  _extraDepth = 0;
  _isHighlighter = false;
  _rendererContextGeneration = -1;
  _textureCache = null;
  _textureOwnerCache = null;
  _textureIsShared = false;
  get uniqueId() {
    return this._uniqueId;
  }
  get visible() {
    return this._isVisible && this._canBeVisible;
  }
  get offset() {
    return this._offset;
  }
  get relativeDepth() {
    return this._relativeDepth + this._extraDepth;
  }
  set extraDepth(extraDepth) {
    this._extraDepth = extraDepth;
  }
  get color() {
    return this._color;
  }
  set color(e) {
    this._color = e >>> 0;
  }
  get type() {
    return this._type;
  }
  get leftSide() {
    return this._leftSide;
  }
  get rightSide() {
    return this._rightSide;
  }
  get location() {
    return this._planeLocation;
  }
  get normal() {
    return this._normal;
  }
  get hasTexture() {
    return this._hasTexture;
  }
  set hasTexture(hasTexture) {
    if (hasTexture !== this._hasTexture) {
      this.invalidateSharedTexture();
    }
    this._hasTexture = hasTexture;
  }
  set rasterizer(rasterizer) {
    if (rasterizer !== this._rasterizer) {
      this.invalidateSharedTexture();
    }
    this._rasterizer = rasterizer;
  }
  set textureCache(textureCache) {
    if (textureCache !== this._textureCache) {
      this.invalidateSharedTexture();
      this._maskScratchTexture?.clear();
      this._maskScratchTexture = null;
    }
    this._textureCache = textureCache;
  }
  set maskManager(maskManager) {
    this._maskManager = maskManager;
  }
  set id(e) {
    if (e !== this._id) {
      this.resetTextureCache();
      this._id = e;
    }
  }
  get canBeVisible() {
    return this._canBeVisible;
  }
  set canBeVisible(canBeVisible) {
    if (canBeVisible !== this._canBeVisible) {
      if (!this._canBeVisible) {
        this.resetTextureCache();
      }
      this._canBeVisible = canBeVisible;
    }
  }
  get isHighlighter() {
    return this._isHighlighter;
  }
  set isHighlighter(isHighlighter) {
    if (isHighlighter !== this._isHighlighter) {
      this.invalidateSharedTexture();
    }
    this._isHighlighter = isHighlighter;
  }
  get bitmapData() {
    return !this.visible || this._planeRenderTexture == null
      ? null
      : (this._cachedBitmapData != null &&
          (this._cachedBitmapData.width !== this._planeRenderTexture.width ||
            this._cachedBitmapData.height !== this._planeRenderTexture.height) &&
          (this._cachedBitmapData.dispose(), (this._cachedBitmapData = null)),
        this._cachedBitmapData == null && (this._cachedBitmapData = textureToBitmapData(this._planeRenderTexture)),
        this._cachedBitmapData);
  }
  get nativeTexture() {
    return this.visible ? (this.ensureHitMaskProvider(), this._planeRenderTexture) : null;
  }
  cloneBitmapData() {
    let bitmapData = this.bitmapData;
    if (!this.visible || bitmapData == null) return null;
    try {
      return bitmapData.clone();
    } catch {
      return null;
    }
  }
  dispose() {
    for (
      this._cachedBitmapData?.dispose(),
        this._cachedBitmapData = null,
        this._planeRenderTexture != null &&
          !this._textureOwnerCache?.owns(this._planeRenderTexture) &&
          this._planeRenderTexture.destroy(true),
        this._planeRenderTexture = null,
        this.disposeMaskTextures();
      this._retiredTextures.length > 0;
    )
      this._retiredTextures.shift()?.destroy(true);
    for (let i = 0; i < this._textures.length; i++) {
      let withIndex = this._textures.getWithIndex(i);
      if (withIndex?.texture instanceof RenderTexture) {
        withIndex.texture.destroy(true);
      }
      withIndex?.dispose();
    }
    this._textures.dispose();
    this._activeTexture = null;
    this._rasterizer = null;
    this._bitmapMasksOld = [];
    this._rectangleMasksOld = [];
    this._isDisposed = true;
  }
  copyBitmapData(bitmapData) {
    let bitmapData2 = this.bitmapData;
    return !this.visible ||
      bitmapData2 == null ||
      bitmapData == null ||
      bitmapData2.width !== bitmapData.width ||
      bitmapData2.height !== bitmapData.height
      ? null
      : (bitmapData.copyPixels(bitmapData2, bitmapData2.rect, RoomPlane.ZERO_POINT), bitmapData);
  }
  getDrawingDatas(roomGeometry) {
    let t = [];
    if (!this._isVisible) return t;
    let r = null;
    try {
      r = this.resolveMasks(roomGeometry);
      let layers = this._rasterizer?.getLayers(this._id ?? "") ?? [];
      for (let s of layers) {
        if (!(s instanceof PlaneVisualizationLayer)) continue;
        let o;
        if (this._hasTexture && s.getMaterial() != null) {
          let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
          let materialCellMatrix = s.getMaterial()?.getMaterialCellMatrix(coordinatePosition) ?? null;
          if (materialCellMatrix == null) continue;
          o = new PlaneDrawingData(r, RoomPlane.blend(this._color, s.getColor()), materialCellMatrix.isBottomAligned());
          Randomizer.setSeed(this._randomSeed);
          for (let f of materialCellMatrix.getColumns(this.screenWidth(roomGeometry))) {
            if (!(f instanceof PlaneMaterialCellColumn)) continue;
            let l = [];
            for (let b of f.getCells()) {
              if (!(b instanceof PlaneMaterialCell)) continue;
              let assetName = b.getAssetName(coordinatePosition);
              if (assetName != null) {
                l.push(assetName);
              }
            }
            if (l.length > 0) {
              if (!f.isRepeated()) {
                l.push("");
              }
              o.addAssetColumn(l);
            }
          }
          if (o.assetNameColumns.length > 0) {
            t.push(o);
          }
        } else {
          o = new PlaneDrawingData(r, RoomPlane.blend(this._color, s.getColor()));
          t.push(o);
        }
      }
    } catch {}
    if (t.length === 0) {
      t.push(new PlaneDrawingData(r, this._color));
    }
    return t;
  }
  update(roomGeometry, t) {
    if (roomGeometry == null || this._isDisposed) return false;
    let rendererContextGeneration = getRendererContextGeneration();
    if (rendererContextGeneration !== this._rendererContextGeneration) {
      this.resetTextureCache();
      this.retireTexture(this._planeRenderTexture);
      this._planeRenderTexture = null;
      this._textureOwnerCache = null;
      this.disposeMaskTextures();
      this.resetCachedBitmapData();
      this._rendererContextGeneration = rendererContextGeneration;
    }
    let a = false;
    if (this._geometryUpdateId !== roomGeometry.updateId) {
      a = true;
    }
    if ((!a || !this._canBeVisible) && !this.visible) return false;
    if (a) {
      this._activeTexture = null;
      let s = Vector3d.cosAngle(roomGeometry.directionAxis, this._normal);
      if (s > -0.001) return this._isVisible ? ((this._isVisible = false), true) : false;
      for (let f of this._secondaryNormals)
        if (((s = Vector3d.cosAngle(roomGeometry.directionAxis, f)), s > -0.001))
          return this._isVisible ? ((this._isVisible = false), true) : false;
      this.updateCorners(roomGeometry);
      let d = roomGeometry.getScreenPosition(this._planeOrigin)?.z ?? 0;
      let c = Math.max(this._cornerA.z, this._cornerB.z, this._cornerC.z, this._cornerD.z) - d;
      if (this._type === RoomPlane.TYPE_FLOOR) {
        c -= (this._planeLocation.z + Math.min(0, this._leftSide.z, this._rightSide.z)) * 8;
      }
      if (this._type === RoomPlane.TYPE_LANDSCAPE) {
        c += 0.02;
      }
      this._relativeDepth = c;
      this._isVisible = true;
      this._geometryUpdateId = roomGeometry.updateId;
    }
    if (a || this.needsNewTexture(roomGeometry, t)) {
      if (this._widthValue < 1 || this._heightValue < 1) {
        this.retireTexture(this._planeRenderTexture);
        this._planeRenderTexture = null;
        this.resetCachedBitmapData();
        return a;
      }
      let sharedTextureKey = this.getSharedTextureKey(roomGeometry);
      let o = sharedTextureKey == null ? null : (this._textureCache?.get(sharedTextureKey) ?? null);
      if (o != null && sharedTextureKey != null) {
        if (this._planeRenderTexture !== o) {
          this.retireTexture(this._planeRenderTexture);
          this._planeRenderTexture = o;
          this._textureOwnerCache = this._textureCache;
          this.resetCachedBitmapData(false);
        }
        this._bitmapMasksOld.length = 0;
        this._rectangleMasksOld.length = 0;
        this._maskChanged = false;
        this.disposeMaskTextures();
        this._textureIsShared = true;
        this.storeSharedTextureInfo(sharedTextureKey, roomGeometry);
        return true;
      }
      if (this._planeRenderTexture != null && this._textureOwnerCache?.owns(this._planeRenderTexture)) {
        this._planeRenderTexture = null;
        this._textureOwnerCache = null;
      }
      this._textureIsShared = false;
      if (
        this._planeRenderTexture == null ||
        this._widthValue !== this._planeRenderTexture.width ||
        this._heightValue !== this._planeRenderTexture.height
      ) {
        this.retireTexture(this._planeRenderTexture);
        this._planeRenderTexture = createNearestRenderTexture(this._widthValue, this._heightValue);
      } else if (!clearRenderTexture(this._planeRenderTexture)) return false;
      this.resetCachedBitmapData();
      Randomizer.setSeed(this._randomSeed);
      let texture = this.getTexture(roomGeometry, t);
      if (texture != null) {
        this.renderTexture(roomGeometry, texture);
        if (
          sharedTextureKey != null &&
          this._planeRenderTexture != null &&
          this._activeTexture != null &&
          this._activeTexture.timeStamp < 0
        ) {
          this._textureIsShared = this._textureCache?.add(sharedTextureKey, this._planeRenderTexture) ?? false;
          if (this._textureIsShared) {
            this._textureOwnerCache = this._textureCache;
            this.storeSharedTextureInfo(sharedTextureKey, roomGeometry);
          }
        }
      } else {
        this.dispose();
        return false;
      }
      return texture != null || a;
    }
    return false;
  }
  resetBitmapMasks() {
    if (!(this._isDisposed || !this._useMask)) {
      if (this._bitmapMasks.length !== 0) {
        this._maskChanged = true;
        this._bitmapMasks.length = 0;
      }
    }
  }
  addBitmapMask(e, t, r) {
    if (!this._useMask) return false;
    for (let a of this._bitmapMasks) if (a.type === e && a.leftSideLoc === t && a.rightSideLoc === r) return false;
    this._bitmapMasks.push(new RoomPlaneBitmapMask(e, t, r));
    this._maskChanged = true;
    return true;
  }
  resetRectangleMasks() {
    if (this._useMask && this._rectangleMasks.length !== 0) {
      this._maskChanged = true;
      this._rectangleMasks.length = 0;
    }
  }
  addRectangleMask(e, t, r, a) {
    if (!this._useMask) return false;
    for (let s of this._rectangleMasks)
      if (s.leftSideLoc === e && s.rightSideLoc === t && s.leftSideLength === r && s.rightSideLength === a)
        return false;
    this._rectangleMasks.push(new RoomPlaneRectangleMask(e, t, r, a));
    this._maskChanged = true;
    return true;
  }
  cacheTexture(e, activeTexture) {
    let r = this._textures.remove(e);
    if (r != null) {
      if (activeTexture.texture !== r.texture && r.texture instanceof RenderTexture) {
        r.texture.destroy(true);
      }
      r.dispose();
    }
    this._activeTexture = activeTexture;
    this._textures.add(e, activeTexture);
    return true;
  }
  resetTextureCache(bitmapData = null) {
    this._textureIsShared = false;
    for (let i = 0; i < this._textures.length; i++) {
      let withIndex = this._textures.getWithIndex(i);
      if (withIndex?.texture instanceof RenderTexture && withIndex.texture !== bitmapData) {
        withIndex.texture.destroy(true);
      }
      withIndex?.dispose();
    }
    this._textures.reset();
    this._activeTexture = null;
  }
  invalidateSharedTexture() {
    if (this._textureIsShared) {
      this.resetTextureCache();
    }
  }
  getTextureIdentifier(e) {
    return this._rasterizer?.getTextureIdentifier(e, this._normal) ?? String(e);
  }
  isTextureDestroyed(e) {
    let t = e?.texture instanceof RenderTexture ? e.texture : null;
    return t != null && t.source == null;
  }
  needsNewTexture(roomGeometry, t) {
    if (
      roomGeometry == null ||
      (this.updateMaskChangeStatus(),
      this._textureIsShared && this._planeRenderTexture?.source != null && !this._maskChanged)
    )
      return false;
    let r = this._activeTexture;
    if (r == null) {
      r = this._textures.getValue(this.getTextureIdentifier(roomGeometry.scale)) ?? null;
    }
    return (
      this._canBeVisible &&
      (r == null || this.isTextureDestroyed(r) || (r.timeStamp >= 0 && t > r.timeStamp) || this._maskChanged)
    );
  }
  getSharedTextureKey(e) {
    if (
      this._textureCache == null ||
      this._rasterizer == null ||
      this._type !== RoomPlane.TYPE_FLOOR ||
      this._isHighlighter ||
      this._bitmapMasks.length > 0 ||
      this._rectangleMasks.length > 0 ||
      this._leftSide.length > 1 ||
      this._rightSide.length > 1
    )
      return null;
    let coordinatePosition = e.getCoordinatePosition(this._normal);
    let r =
      this._textureIsShared && this._planeRenderTexture != null
        ? RoomPlane._sharedTextureInfos.get(this._planeRenderTexture)
        : null;
    return r != null &&
      r.scale === e.scale &&
      r.normalX === coordinatePosition?.x &&
      r.normalY === coordinatePosition?.y &&
      r.normalZ === coordinatePosition?.z &&
      r.cachedLeftSideLength === this._leftSide.length &&
      r.cachedRightSideLength === this._rightSide.length &&
      r.width === this._widthValue &&
      r.height === this._heightValue &&
      r.corners[0] === this._cornerA.x &&
      r.corners[1] === this._cornerA.y &&
      r.corners[2] === this._cornerB.x &&
      r.corners[3] === this._cornerB.y &&
      r.corners[4] === this._cornerC.x &&
      r.corners[5] === this._cornerC.y &&
      r.corners[6] === this._cornerD.x &&
      r.corners[7] === this._cornerD.y
      ? r.key
      : this._rasterizer.isStaticForNormal(this._id ?? "", e.scale, coordinatePosition, this._hasTexture)
        ? [
            this._textureCache.getCacheObjectId(this._rasterizer),
            this._id ?? "",
            e.scale,
            this._hasTexture,
            this._leftSide.length,
            this._rightSide.length,
            coordinatePosition?.x,
            coordinatePosition?.y,
            coordinatePosition?.z,
            this._textureOffsetX,
            this._textureOffsetY,
            this._widthValue,
            this._heightValue,
            this._cornerA.x,
            this._cornerA.y,
            this._cornerB.x,
            this._cornerB.y,
            this._cornerC.x,
            this._cornerC.y,
            this._cornerD.x,
            this._cornerD.y,
          ].join("|")
        : null;
  }
  storeSharedTextureInfo(key, t) {
    let planeRenderTexture = this._planeRenderTexture;
    if (planeRenderTexture == null || RoomPlane._sharedTextureInfos.has(planeRenderTexture)) return;
    let coordinatePosition = t.getCoordinatePosition(this._normal);
    RoomPlane._sharedTextureInfos.set(planeRenderTexture, {
      key,
      scale: t.scale,
      normalX: coordinatePosition?.x,
      normalY: coordinatePosition?.y,
      normalZ: coordinatePosition?.z,
      cachedLeftSideLength: this._leftSide.length,
      cachedRightSideLength: this._rightSide.length,
      width: this._widthValue,
      height: this._heightValue,
      corners: [
        this._cornerA.x,
        this._cornerA.y,
        this._cornerB.x,
        this._cornerB.y,
        this._cornerC.x,
        this._cornerC.y,
        this._cornerD.x,
        this._cornerD.y,
      ],
    });
  }
  getTexture(roomGeometry, t) {
    if (roomGeometry == null) return null;
    let textureIdentifier = this.getTextureIdentifier(roomGeometry.scale);
    let a = null;
    if (this.needsNewTexture(roomGeometry, t)) {
      let s = this._leftSide.length * roomGeometry.scale;
      let o = this._rightSide.length * roomGeometry.scale;
      let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
      a = this._activeTexture ?? this._textures.getValue(textureIdentifier) ?? null;
      if (this.isTextureDestroyed(a)) {
        a = null;
      }
      let c = a?.texture instanceof RenderTexture ? a.texture : null;
      if (this._rasterizer != null)
        a = this._rasterizer.render(
          c,
          this._id ?? "",
          s,
          o,
          roomGeometry.scale,
          coordinatePosition,
          this._hasTexture,
          this._textureOffsetX,
          this._textureOffsetY,
          this._textureMaxX,
          this._textureMaxY,
          t,
        );
      else {
        let nearestRenderTexture = createNearestRenderTexture(Math.max(1, Math.round(s)), Math.max(1, Math.round(o)));
        if (nearestRenderTexture != null) {
          fillRenderTexture(nearestRenderTexture, this._color | 4278190080, 1);
        }
        a = new PlaneBitmapData(nearestRenderTexture, -1);
      }
      if (a != null) {
        this.updateMask(a.texture, roomGeometry);
        this.cacheTexture(textureIdentifier, a);
      }
    } else a = this._activeTexture ?? this._textures.getValue(textureIdentifier) ?? null;
    return a != null ? ((this._activeTexture = a), a.texture) : null;
  }
  resolveMasks(roomGeometry) {
    if (!this._useMask || this._maskTexture == null) return null;
    let t = null;
    let r = 0;
    let a = 0;
    let planeDrawingData = new PlaneDrawingData();
    for (let o of this._bitmapMasks) {
      t = o;
      if (t == null) continue;
      let mask = this._maskManager?.getMask(t.type) ?? null;
      if (!(mask instanceof PlaneMask)) continue;
      let assetName = mask.getAssetName(roomGeometry.scale) ?? null;
      if (assetName == null) continue;
      let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
      let graphicAsset = mask.getGraphicAsset(roomGeometry.scale, coordinatePosition);
      if (graphicAsset == null) continue;
      r = Math.trunc(this._maskTexture.width * (1 - t.leftSideLoc / this._leftSide.length));
      a = Math.trunc(this._maskTexture.height * (1 - t.rightSideLoc / this._rightSide.length));
      let flashPoint = new FlashPoint(r + graphicAsset.offsetX, a + graphicAsset.offsetY);
      planeDrawingData.addMask(assetName, flashPoint, graphicAsset.flipH, graphicAsset.flipV);
    }
    return planeDrawingData;
  }
  screenWidth(roomGeometry) {
    let screenPoint = roomGeometry.getScreenPoint(new Vector3d(0, 0, 0));
    let screenPoint2 = roomGeometry.getScreenPoint(new Vector3d(0, 1, 0));
    return screenPoint == null || screenPoint2 == null
      ? 0
      : Math.round(this._leftSide.length * Math.abs(screenPoint.x - screenPoint2.x));
  }
  static blend(e, t) {
    return Canvas.colorize(t, (e | 4278190080) >>> 0) & 16777215;
  }
  updateCorners(roomGeometry) {
    let t = Vector3d.sum(this._planeLocation, this._rightSide);
    let r = Vector3d.sum(Vector3d.sum(this._planeLocation, this._leftSide), this._rightSide);
    let a = Vector3d.sum(this._planeLocation, this._leftSide);
    this._cornerA.assign(roomGeometry.getScreenPosition(this._planeLocation));
    if (t != null) {
      this._cornerB.assign(roomGeometry.getScreenPosition(t));
    }
    if (r != null) {
      this._cornerC.assign(roomGeometry.getScreenPosition(r));
    }
    if (a != null) {
      this._cornerD.assign(roomGeometry.getScreenPosition(a));
    }
    let screenPoint = roomGeometry.getScreenPoint(this._planeOrigin);
    if (screenPoint != null) {
      this._offset.x = screenPoint.x;
      this._offset.y = screenPoint.y;
    }
    this._cornerA.x = Math.round(this._cornerA.x);
    this._cornerA.y = Math.round(this._cornerA.y);
    this._cornerB.x = Math.round(this._cornerB.x);
    this._cornerB.y = Math.round(this._cornerB.y);
    this._cornerC.x = Math.round(this._cornerC.x);
    this._cornerC.y = Math.round(this._cornerC.y);
    this._cornerD.x = Math.round(this._cornerD.x);
    this._cornerD.y = Math.round(this._cornerD.y);
    this._offset.x = Math.round(this._offset.x);
    this._offset.y = Math.round(this._offset.y);
    let o = Math.min(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let d = Math.max(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let c = Math.min(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    let f = Math.max(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    d -= o;
    this._offset.x -= o;
    this._cornerA.x -= o;
    this._cornerB.x -= o;
    this._cornerC.x -= o;
    this._cornerD.x -= o;
    f -= c;
    this._offset.y -= c;
    this._cornerA.y -= c;
    this._cornerB.y -= c;
    this._cornerC.y -= c;
    this._cornerD.y -= c;
    this._widthValue = d;
    this._heightValue = f;
  }
  renderTexture(roomGeometry, bitmapData) {
    if (this._planeRenderTexture == null) return;
    let r = this._cornerD.x - this._cornerC.x;
    let a = this._cornerD.y - this._cornerC.y;
    let s = this._cornerB.x - this._cornerC.x;
    let o = this._cornerB.y - this._cornerC.y;
    if (this._type === RoomPlane.TYPE_WALL || this._type === RoomPlane.TYPE_LANDSCAPE) {
      if (Math.abs(s - bitmapData.width) <= 1) {
        s = bitmapData.width;
      }
      if (Math.abs(o - bitmapData.width) <= 1) {
        o = bitmapData.width;
      }
      if (Math.abs(r - bitmapData.height) <= 1) {
        r = bitmapData.height;
      }
      if (Math.abs(a - bitmapData.height) <= 1) {
        a = bitmapData.height;
      }
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.a = s / bitmapData.width;
    flashMatrix.b = o / bitmapData.width;
    flashMatrix.c = r / bitmapData.height;
    flashMatrix.d = a / bitmapData.height;
    flashMatrix.translate(this._cornerC.x, this._cornerC.y);
    this.draw(bitmapData, flashMatrix);
  }
  draw(bitmapData, t) {
    if (this._planeRenderTexture != null) {
      drawTextureWithMatrix(this._planeRenderTexture, bitmapData, t, true);
    }
  }
  updateMaskChangeStatus() {
    if (!this._maskChanged) return;
    let e = 0;
    let t = 0;
    let r = true;
    if (this._bitmapMasks.length === this._bitmapMasksOld.length)
      for (; e < this._bitmapMasks.length; e++) {
        let a = this._bitmapMasks[e];
        if (a == null) continue;
        let s = false;
        for (; t < this._bitmapMasksOld.length; t++) {
          let o = this._bitmapMasksOld[t];
          if (o != null && o.type === a.type && o.leftSideLoc === a.leftSideLoc && o.rightSideLoc === a.rightSideLoc) {
            s = true;
            break;
          }
        }
        if (!s) {
          r = false;
          break;
        }
      }
    else r = false;
    if (this._rectangleMasks.length > this._rectangleMasksOld.length) {
      r = false;
    }
    if (r) {
      this._maskChanged = false;
    }
  }
  updateMask(bitmapData, roomGeometry) {
    if (!this._useMask || bitmapData == null || roomGeometry == null) return;
    let r = this._bitmapMasks.length > 0 || this._rectangleMasks.length > 0;
    if (!r && !this._maskChanged) return;
    if (!r) {
      this._bitmapMasksOld = [];
      this._rectangleMasksOld = [];
      this.disposeMaskTextures();
      this._maskChanged = false;
      return;
    }
    if (this._maskManager == null) return;
    this.updateMaskChangeStatus();
    let width = bitmapData.width;
    let height = bitmapData.height;
    if (this._maskTexture == null || this._maskTexture.width !== width || this._maskTexture.height !== height) {
      this._maskTexture?.destroy(true);
      this._maskTexture = createNearestRenderTexture(width, height);
      this._maskChanged = true;
    }
    if (this._maskChanged) {
      this._bitmapMasksOld = [];
      this._rectangleMasksOld = [];
      clearRenderTexture(this._maskTexture);
      this.resetTextureCache(bitmapData);
      let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
      for (let d of this._bitmapMasks) {
        let c = Math.trunc(this._maskTexture.width - (this._maskTexture.width * d.leftSideLoc) / this._leftSide.length);
        let f = Math.trunc(
          this._maskTexture.height - (this._maskTexture.height * d.rightSideLoc) / this._rightSide.length,
        );
        this._maskManager?.updateMask(this._maskTexture, d.type, roomGeometry.scale, coordinatePosition, c, f);
        this._bitmapMasksOld.push(new RoomPlaneBitmapMask(d.type, d.leftSideLoc, d.rightSideLoc));
      }
      for (let d of this._rectangleMasks) {
        let c = Math.trunc(this._maskTexture.width - (this._maskTexture.width * d.leftSideLoc) / this._leftSide.length);
        let f = Math.trunc(
          this._maskTexture.height - (this._maskTexture.height * d.rightSideLoc) / this._rightSide.length,
        );
        let l = Math.trunc((this._maskTexture.width * d.leftSideLength) / this._leftSide.length);
        let b = Math.trunc((this._maskTexture.height * d.rightSideLength) / this._rightSide.length);
        let sprite = new Sprite(Texture.WHITE);
        sprite.tint = 0;
        sprite.width = l;
        sprite.height = b;
        sprite.position.set(c - l, f - b);
        renderContainerToTexture(this._maskTexture, sprite, false);
        sprite.destroy();
        this._rectangleMasksOld.push(
          new RoomPlaneRectangleMask(d.leftSideLength, d.rightSideLoc, d.leftSideLength, d.rightSideLength),
        );
      }
      this._maskChanged = false;
    }
    if (bitmapData instanceof RenderTexture) {
      (this._textureCache?.maskApplier ?? (this._maskScratchTexture ??= new applyPlaneMaskToTexture())).applyMask(
        bitmapData,
        this._maskTexture,
      );
    }
  }
  resetCachedBitmapData(e = true) {
    this._cachedBitmapData?.dispose();
    this._cachedBitmapData = null;
    let source = this._planeRenderTexture?.source;
    if (source != null && e) {
      source.hitMask = void 0;
    }
  }
  retireTexture(e) {
    if (!(e == null || this._textureOwnerCache?.owns(e)))
      for (this._retiredTextures.push(e); this._retiredTextures.length > 2;)
        this._retiredTextures.shift()?.destroy(true);
  }
  ensureHitMaskProvider() {
    let source = this._planeRenderTexture?.source;
    if (!(source == null || source._alphaHitMaskProvider != null)) {
      source._alphaHitMaskProvider = () => {
        if (this._cachedBitmapData == null && this.visible && this._planeRenderTexture != null)
          return readTextureAlphaHitMask(this._planeRenderTexture);
        let cachedBitmapData = this._cachedBitmapData;
        let bitmapData = this.bitmapData;
        try {
          return bitmapData?.createAlphaHitMask() ?? null;
        } finally {
          if (bitmapData != null && bitmapData !== cachedBitmapData) {
            if (this._cachedBitmapData === bitmapData) {
              this._cachedBitmapData = null;
            }
            bitmapData.dispose();
          }
        }
      };
    }
  }
  disposeMaskTextures() {
    this._maskTexture?.destroy(true);
    this._maskTexture = null;
    this._maskScratchTexture?.clear();
    this._maskScratchTexture = null;
  }
};
