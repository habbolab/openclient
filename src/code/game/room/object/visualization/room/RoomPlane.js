var RoomPlane = class RoomPlane {
  constructor(
    planeOrigin,
    planeLocation,
    leftSide,
    rightSide,
    type,
    useMask,
    secondaryNormals,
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
    this._planeOrigin.assign(planeOrigin);
    this._planeLocation.assign(planeLocation);
    this._leftSide.assign(leftSide);
    this._rightSide.assign(rightSide);
    let crossProduct = Vector3d.crossProduct(this._leftSide, this._rightSide);
    if (crossProduct != null) {
      this._normal.assign(crossProduct);
      if (this._normal.length > 0) {
        this._normal.mul(1 / this._normal.length);
      }
    }
    if (secondaryNormals != null)
      for (let secondaryNormal of secondaryNormals) {
        if (secondaryNormal == null) continue;
        let vector3d = new Vector3d();
        vector3d.assign(secondaryNormal);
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
  set color(color) {
    this._color = color >>> 0;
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
  set id(id) {
    if (id !== this._id) {
      this.resetTextureCache();
      this._id = id;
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
    let planeBitmapData = this.bitmapData;
    return !this.visible ||
      planeBitmapData == null ||
      bitmapData == null ||
      planeBitmapData.width !== bitmapData.width ||
      planeBitmapData.height !== bitmapData.height
      ? null
      : (bitmapData.copyPixels(planeBitmapData, planeBitmapData.rect, RoomPlane.ZERO_POINT), bitmapData);
  }
  getDrawingDatas(roomGeometry) {
    let drawingDatas = [];
    if (!this._isVisible) return drawingDatas;
    let maskDrawingData = null;
    try {
      maskDrawingData = this.resolveMasks(roomGeometry);
      let layers = this._rasterizer?.getLayers(this._id ?? "") ?? [];
      for (let layer of layers) {
        if (!(layer instanceof PlaneVisualizationLayer)) continue;
        let drawingData;
        if (this._hasTexture && layer.getMaterial() != null) {
          let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
          let materialCellMatrix = layer.getMaterial()?.getMaterialCellMatrix(coordinatePosition) ?? null;
          if (materialCellMatrix == null) continue;
          drawingData = new PlaneDrawingData(
            maskDrawingData,
            RoomPlane.blend(this._color, layer.getColor()),
            materialCellMatrix.isBottomAligned(),
          );
          Randomizer.setSeed(this._randomSeed);
          for (let column of materialCellMatrix.getColumns(this.screenWidth(roomGeometry))) {
            if (!(column instanceof PlaneMaterialCellColumn)) continue;
            let assetNames = [];
            for (let cell of column.getCells()) {
              if (!(cell instanceof PlaneMaterialCell)) continue;
              let assetName = cell.getAssetName(coordinatePosition);
              if (assetName != null) {
                assetNames.push(assetName);
              }
            }
            if (assetNames.length > 0) {
              if (!column.isRepeated()) {
                assetNames.push("");
              }
              drawingData.addAssetColumn(assetNames);
            }
          }
          if (drawingData.assetNameColumns.length > 0) {
            drawingDatas.push(drawingData);
          }
        } else {
          drawingData = new PlaneDrawingData(maskDrawingData, RoomPlane.blend(this._color, layer.getColor()));
          drawingDatas.push(drawingData);
        }
      }
    } catch {}
    if (drawingDatas.length === 0) {
      drawingDatas.push(new PlaneDrawingData(maskDrawingData, this._color));
    }
    return drawingDatas;
  }
  update(roomGeometry, time) {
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
    let geometryChanged = false;
    if (this._geometryUpdateId !== roomGeometry.updateId) {
      geometryChanged = true;
    }
    if ((!geometryChanged || !this._canBeVisible) && !this.visible) return false;
    if (geometryChanged) {
      this._activeTexture = null;
      let cosAngle = Vector3d.cosAngle(roomGeometry.directionAxis, this._normal);
      if (cosAngle > -0.001) return this._isVisible ? ((this._isVisible = false), true) : false;
      for (let secondaryNormal of this._secondaryNormals)
        if (((cosAngle = Vector3d.cosAngle(roomGeometry.directionAxis, secondaryNormal)), cosAngle > -0.001))
          return this._isVisible ? ((this._isVisible = false), true) : false;
      this.updateCorners(roomGeometry);
      let originDepth = roomGeometry.getScreenPosition(this._planeOrigin)?.z ?? 0;
      let depth = Math.max(this._cornerA.z, this._cornerB.z, this._cornerC.z, this._cornerD.z) - originDepth;
      if (this._type === RoomPlane.TYPE_FLOOR) {
        depth -= (this._planeLocation.z + Math.min(0, this._leftSide.z, this._rightSide.z)) * 8;
      }
      if (this._type === RoomPlane.TYPE_LANDSCAPE) {
        depth += 0.02;
      }
      this._relativeDepth = depth;
      this._isVisible = true;
      this._geometryUpdateId = roomGeometry.updateId;
    }
    if (geometryChanged || this.needsNewTexture(roomGeometry, time)) {
      if (this._widthValue < 1 || this._heightValue < 1) {
        this.retireTexture(this._planeRenderTexture);
        this._planeRenderTexture = null;
        this.resetCachedBitmapData();
        return geometryChanged;
      }
      let sharedTextureKey = this.getSharedTextureKey(roomGeometry);
      let sharedTexture = sharedTextureKey == null ? null : (this._textureCache?.get(sharedTextureKey) ?? null);
      if (sharedTexture != null && sharedTextureKey != null) {
        if (this._planeRenderTexture !== sharedTexture) {
          this.retireTexture(this._planeRenderTexture);
          this._planeRenderTexture = sharedTexture;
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
      let texture = this.getTexture(roomGeometry, time);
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
      return texture != null || geometryChanged;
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
  addBitmapMask(type, leftSideLoc, rightSideLoc) {
    if (!this._useMask) return false;
    for (let bitmapMask of this._bitmapMasks)
      if (
        bitmapMask.type === type &&
        bitmapMask.leftSideLoc === leftSideLoc &&
        bitmapMask.rightSideLoc === rightSideLoc
      )
        return false;
    this._bitmapMasks.push(new RoomPlaneBitmapMask(type, leftSideLoc, rightSideLoc));
    this._maskChanged = true;
    return true;
  }
  resetRectangleMasks() {
    if (this._useMask && this._rectangleMasks.length !== 0) {
      this._maskChanged = true;
      this._rectangleMasks.length = 0;
    }
  }
  addRectangleMask(leftSideLoc, rightSideLoc, leftSideLength, rightSideLength) {
    if (!this._useMask) return false;
    for (let rectangleMask of this._rectangleMasks)
      if (
        rectangleMask.leftSideLoc === leftSideLoc &&
        rectangleMask.rightSideLoc === rightSideLoc &&
        rectangleMask.leftSideLength === leftSideLength &&
        rectangleMask.rightSideLength === rightSideLength
      )
        return false;
    this._rectangleMasks.push(new RoomPlaneRectangleMask(leftSideLoc, rightSideLoc, leftSideLength, rightSideLength));
    this._maskChanged = true;
    return true;
  }
  cacheTexture(textureIdentifier, activeTexture) {
    let previousTexture = this._textures.remove(textureIdentifier);
    if (previousTexture != null) {
      if (activeTexture.texture !== previousTexture.texture && previousTexture.texture instanceof RenderTexture) {
        previousTexture.texture.destroy(true);
      }
      previousTexture.dispose();
    }
    this._activeTexture = activeTexture;
    this._textures.add(textureIdentifier, activeTexture);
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
  getTextureIdentifier(scale) {
    return this._rasterizer?.getTextureIdentifier(scale, this._normal) ?? String(scale);
  }
  isTextureDestroyed(planeBitmapData) {
    let renderTexture = planeBitmapData?.texture instanceof RenderTexture ? planeBitmapData.texture : null;
    return renderTexture != null && renderTexture.source == null;
  }
  needsNewTexture(roomGeometry, time) {
    if (
      roomGeometry == null ||
      (this.updateMaskChangeStatus(),
      this._textureIsShared && this._planeRenderTexture?.source != null && !this._maskChanged)
    )
      return false;
    let planeBitmapData = this._activeTexture;
    if (planeBitmapData == null) {
      planeBitmapData = this._textures.getValue(this.getTextureIdentifier(roomGeometry.scale)) ?? null;
    }
    return (
      this._canBeVisible &&
      (planeBitmapData == null ||
        this.isTextureDestroyed(planeBitmapData) ||
        (planeBitmapData.timeStamp >= 0 && time > planeBitmapData.timeStamp) ||
        this._maskChanged)
    );
  }
  getSharedTextureKey(roomGeometry) {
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
    let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
    let textureInfo =
      this._textureIsShared && this._planeRenderTexture != null
        ? RoomPlane._sharedTextureInfos.get(this._planeRenderTexture)
        : null;
    return textureInfo != null &&
      textureInfo.scale === roomGeometry.scale &&
      textureInfo.normalX === coordinatePosition?.x &&
      textureInfo.normalY === coordinatePosition?.y &&
      textureInfo.normalZ === coordinatePosition?.z &&
      textureInfo.cachedLeftSideLength === this._leftSide.length &&
      textureInfo.cachedRightSideLength === this._rightSide.length &&
      textureInfo.width === this._widthValue &&
      textureInfo.height === this._heightValue &&
      textureInfo.corners[0] === this._cornerA.x &&
      textureInfo.corners[1] === this._cornerA.y &&
      textureInfo.corners[2] === this._cornerB.x &&
      textureInfo.corners[3] === this._cornerB.y &&
      textureInfo.corners[4] === this._cornerC.x &&
      textureInfo.corners[5] === this._cornerC.y &&
      textureInfo.corners[6] === this._cornerD.x &&
      textureInfo.corners[7] === this._cornerD.y
      ? textureInfo.key
      : this._rasterizer.isStaticForNormal(this._id ?? "", roomGeometry.scale, coordinatePosition, this._hasTexture)
        ? [
            this._textureCache.getCacheObjectId(this._rasterizer),
            this._id ?? "",
            roomGeometry.scale,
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
  storeSharedTextureInfo(key, roomGeometry) {
    let planeRenderTexture = this._planeRenderTexture;
    if (planeRenderTexture == null || RoomPlane._sharedTextureInfos.has(planeRenderTexture)) return;
    let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
    RoomPlane._sharedTextureInfos.set(planeRenderTexture, {
      key,
      scale: roomGeometry.scale,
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
  getTexture(roomGeometry, time) {
    if (roomGeometry == null) return null;
    let textureIdentifier = this.getTextureIdentifier(roomGeometry.scale);
    let planeBitmapData = null;
    if (this.needsNewTexture(roomGeometry, time)) {
      let leftLength = this._leftSide.length * roomGeometry.scale;
      let rightLength = this._rightSide.length * roomGeometry.scale;
      let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
      planeBitmapData = this._activeTexture ?? this._textures.getValue(textureIdentifier) ?? null;
      if (this.isTextureDestroyed(planeBitmapData)) {
        planeBitmapData = null;
      }
      let existingTexture = planeBitmapData?.texture instanceof RenderTexture ? planeBitmapData.texture : null;
      if (this._rasterizer != null)
        planeBitmapData = this._rasterizer.render(
          existingTexture,
          this._id ?? "",
          leftLength,
          rightLength,
          roomGeometry.scale,
          coordinatePosition,
          this._hasTexture,
          this._textureOffsetX,
          this._textureOffsetY,
          this._textureMaxX,
          this._textureMaxY,
          time,
        );
      else {
        let nearestRenderTexture = createNearestRenderTexture(
          Math.max(1, Math.round(leftLength)),
          Math.max(1, Math.round(rightLength)),
        );
        if (nearestRenderTexture != null) {
          fillRenderTexture(nearestRenderTexture, this._color | 4278190080, 1);
        }
        planeBitmapData = new PlaneBitmapData(nearestRenderTexture, -1);
      }
      if (planeBitmapData != null) {
        this.updateMask(planeBitmapData.texture, roomGeometry);
        this.cacheTexture(textureIdentifier, planeBitmapData);
      }
    } else planeBitmapData = this._activeTexture ?? this._textures.getValue(textureIdentifier) ?? null;
    return planeBitmapData != null ? ((this._activeTexture = planeBitmapData), planeBitmapData.texture) : null;
  }
  resolveMasks(roomGeometry) {
    if (!this._useMask || this._maskTexture == null) return null;
    let currentMask = null;
    let maskX = 0;
    let maskY = 0;
    let planeDrawingData = new PlaneDrawingData();
    for (let bitmapMask of this._bitmapMasks) {
      currentMask = bitmapMask;
      if (currentMask == null) continue;
      let mask = this._maskManager?.getMask(currentMask.type) ?? null;
      if (!(mask instanceof PlaneMask)) continue;
      let assetName = mask.getAssetName(roomGeometry.scale) ?? null;
      if (assetName == null) continue;
      let coordinatePosition = roomGeometry.getCoordinatePosition(this._normal);
      let graphicAsset = mask.getGraphicAsset(roomGeometry.scale, coordinatePosition);
      if (graphicAsset == null) continue;
      maskX = Math.trunc(this._maskTexture.width * (1 - currentMask.leftSideLoc / this._leftSide.length));
      maskY = Math.trunc(this._maskTexture.height * (1 - currentMask.rightSideLoc / this._rightSide.length));
      let flashPoint = new FlashPoint(maskX + graphicAsset.offsetX, maskY + graphicAsset.offsetY);
      planeDrawingData.addMask(assetName, flashPoint, graphicAsset.flipH, graphicAsset.flipV);
    }
    return planeDrawingData;
  }
  screenWidth(roomGeometry) {
    let screenPoint = roomGeometry.getScreenPoint(new Vector3d(0, 0, 0));
    let unitYScreenPoint = roomGeometry.getScreenPoint(new Vector3d(0, 1, 0));
    return screenPoint == null || unitYScreenPoint == null
      ? 0
      : Math.round(this._leftSide.length * Math.abs(screenPoint.x - unitYScreenPoint.x));
  }
  static blend(planeColor, layerColor) {
    return Canvas.colorize(layerColor, (planeColor | 4278190080) >>> 0) & 16777215;
  }
  updateCorners(roomGeometry) {
    let cornerBPosition = Vector3d.sum(this._planeLocation, this._rightSide);
    let cornerCPosition = Vector3d.sum(Vector3d.sum(this._planeLocation, this._leftSide), this._rightSide);
    let cornerDPosition = Vector3d.sum(this._planeLocation, this._leftSide);
    this._cornerA.assign(roomGeometry.getScreenPosition(this._planeLocation));
    if (cornerBPosition != null) {
      this._cornerB.assign(roomGeometry.getScreenPosition(cornerBPosition));
    }
    if (cornerCPosition != null) {
      this._cornerC.assign(roomGeometry.getScreenPosition(cornerCPosition));
    }
    if (cornerDPosition != null) {
      this._cornerD.assign(roomGeometry.getScreenPosition(cornerDPosition));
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
    let minX = Math.min(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let maxX = Math.max(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let minY = Math.min(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    let maxY = Math.max(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    maxX -= minX;
    this._offset.x -= minX;
    this._cornerA.x -= minX;
    this._cornerB.x -= minX;
    this._cornerC.x -= minX;
    this._cornerD.x -= minX;
    maxY -= minY;
    this._offset.y -= minY;
    this._cornerA.y -= minY;
    this._cornerB.y -= minY;
    this._cornerC.y -= minY;
    this._cornerD.y -= minY;
    this._widthValue = maxX;
    this._heightValue = maxY;
  }
  renderTexture(roomGeometry, bitmapData) {
    if (this._planeRenderTexture == null) return;
    let matrixC = this._cornerD.x - this._cornerC.x;
    let matrixD = this._cornerD.y - this._cornerC.y;
    let matrixA = this._cornerB.x - this._cornerC.x;
    let matrixB = this._cornerB.y - this._cornerC.y;
    if (this._type === RoomPlane.TYPE_WALL || this._type === RoomPlane.TYPE_LANDSCAPE) {
      if (Math.abs(matrixA - bitmapData.width) <= 1) {
        matrixA = bitmapData.width;
      }
      if (Math.abs(matrixB - bitmapData.width) <= 1) {
        matrixB = bitmapData.width;
      }
      if (Math.abs(matrixC - bitmapData.height) <= 1) {
        matrixC = bitmapData.height;
      }
      if (Math.abs(matrixD - bitmapData.height) <= 1) {
        matrixD = bitmapData.height;
      }
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.a = matrixA / bitmapData.width;
    flashMatrix.b = matrixB / bitmapData.width;
    flashMatrix.c = matrixC / bitmapData.height;
    flashMatrix.d = matrixD / bitmapData.height;
    flashMatrix.translate(this._cornerC.x, this._cornerC.y);
    this.draw(bitmapData, flashMatrix);
  }
  draw(bitmapData, matrix) {
    if (this._planeRenderTexture != null) {
      drawTextureWithMatrix(this._planeRenderTexture, bitmapData, matrix, true);
    }
  }
  updateMaskChangeStatus() {
    if (!this._maskChanged) return;
    let index = 0;
    let oldIndex = 0;
    let unchanged = true;
    if (this._bitmapMasks.length === this._bitmapMasksOld.length)
      for (; index < this._bitmapMasks.length; index++) {
        let bitmapMask = this._bitmapMasks[index];
        if (bitmapMask == null) continue;
        let found = false;
        for (; oldIndex < this._bitmapMasksOld.length; oldIndex++) {
          let oldBitmapMask = this._bitmapMasksOld[oldIndex];
          if (
            oldBitmapMask != null &&
            oldBitmapMask.type === bitmapMask.type &&
            oldBitmapMask.leftSideLoc === bitmapMask.leftSideLoc &&
            oldBitmapMask.rightSideLoc === bitmapMask.rightSideLoc
          ) {
            found = true;
            break;
          }
        }
        if (!found) {
          unchanged = false;
          break;
        }
      }
    else unchanged = false;
    if (this._rectangleMasks.length > this._rectangleMasksOld.length) {
      unchanged = false;
    }
    if (unchanged) {
      this._maskChanged = false;
    }
  }
  updateMask(bitmapData, roomGeometry) {
    if (!this._useMask || bitmapData == null || roomGeometry == null) return;
    let hasMasks = this._bitmapMasks.length > 0 || this._rectangleMasks.length > 0;
    if (!hasMasks && !this._maskChanged) return;
    if (!hasMasks) {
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
      for (let bitmapMask of this._bitmapMasks) {
        let maskX = Math.trunc(
          this._maskTexture.width - (this._maskTexture.width * bitmapMask.leftSideLoc) / this._leftSide.length,
        );
        let maskY = Math.trunc(
          this._maskTexture.height - (this._maskTexture.height * bitmapMask.rightSideLoc) / this._rightSide.length,
        );
        this._maskManager?.updateMask(
          this._maskTexture,
          bitmapMask.type,
          roomGeometry.scale,
          coordinatePosition,
          maskX,
          maskY,
        );
        this._bitmapMasksOld.push(
          new RoomPlaneBitmapMask(bitmapMask.type, bitmapMask.leftSideLoc, bitmapMask.rightSideLoc),
        );
      }
      for (let rectangleMask of this._rectangleMasks) {
        let maskX = Math.trunc(
          this._maskTexture.width - (this._maskTexture.width * rectangleMask.leftSideLoc) / this._leftSide.length,
        );
        let maskY = Math.trunc(
          this._maskTexture.height - (this._maskTexture.height * rectangleMask.rightSideLoc) / this._rightSide.length,
        );
        let maskWidth = Math.trunc((this._maskTexture.width * rectangleMask.leftSideLength) / this._leftSide.length);
        let maskHeight = Math.trunc(
          (this._maskTexture.height * rectangleMask.rightSideLength) / this._rightSide.length,
        );
        let sprite = new Sprite(Texture.WHITE);
        sprite.tint = 0;
        sprite.width = maskWidth;
        sprite.height = maskHeight;
        sprite.position.set(maskX - maskWidth, maskY - maskHeight);
        renderContainerToTexture(this._maskTexture, sprite, false);
        sprite.destroy();
        this._rectangleMasksOld.push(
          new RoomPlaneRectangleMask(
            rectangleMask.leftSideLength,
            rectangleMask.rightSideLoc,
            rectangleMask.leftSideLength,
            rectangleMask.rightSideLength,
          ),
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
  resetCachedBitmapData(clearHitMask = true) {
    this._cachedBitmapData?.dispose();
    this._cachedBitmapData = null;
    let source = this._planeRenderTexture?.source;
    if (source != null && clearHitMask) {
      source.hitMask = void 0;
    }
  }
  retireTexture(texture) {
    if (!(texture == null || this._textureOwnerCache?.owns(texture)))
      for (this._retiredTextures.push(texture); this._retiredTextures.length > 2;)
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
