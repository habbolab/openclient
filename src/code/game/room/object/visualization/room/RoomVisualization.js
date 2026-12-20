var RoomVisualization = class RoomVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "RoomVisualization");
  }
  static FLOOR_COLOR = 16777215;
  static FLOOR_COLOR_LEFT = 14540253;
  static FLOOR_COLOR_RIGHT = 12303291;
  static WALL_COLOR_TOP = 16777215;
  static WALL_COLOR_SIDE = 13421772;
  static WALL_COLOR_BOTTOM = 10066329;
  static WALL_COLOR_BORDER = 10066329;
  static LANDSCAPE_COLOR_TOP = 16777215;
  static LANDSCAPE_COLOR_SIDE = 13421772;
  static LANDSCAPE_COLOR_BOTTOM = 10066329;
  static ROOM_DEPTH_OFFSET = 1e3;
  _roomVisualizationData = null;
  _roomPlaneParser = null;
  _planes = [];
  _planeTextureCache = new PlaneTextureCache();
  _planeIndexByParserIndex = new Map();
  _planesInitialized = false;
  _visiblePlanes = [];
  _visiblePlaneSpriteNumbers = [];
  _boundingRectangle = null;
  _bitmapMaskParser = null;
  _wallTextureType = null;
  _floorTextureType = null;
  _landscapeTextureType = null;
  _floorThicknessMultiplier = Number.NaN;
  _wallThicknessMultiplier = Number.NaN;
  _floorHoleUpdateTime = Number.NaN;
  _planeMaskXml = null;
  _backgroundColor = 16777215;
  _backgroundRed = 255;
  _backgroundGreen = 255;
  _backgroundBlue = 255;
  _assetNameVersion = 0;
  _lastUpdateTime = -1e3;
  _textureUpdateInterval = 250;
  _geometryUpdateId = -1;
  _directionX = 0;
  _directionY = 0;
  _directionZ = 0;
  _geometryScale = 0;
  _planeTypeVisibilities = [];
  _highlightAreaX = 0;
  _highlightAreaY = 0;
  _highlightAreaWidth = 0;
  _highlightAreaHeight = 0;
  _highlightFilter = [];
  get floorRelativeDepth() {
    return RoomVisualization.ROOM_DEPTH_OFFSET + 0.1;
  }
  get wallRelativeDepth() {
    return RoomVisualization.ROOM_DEPTH_OFFSET + 0.5;
  }
  get wallAdRelativeDepth() {
    return RoomVisualization.ROOM_DEPTH_OFFSET + 0.49;
  }
  get planeCount() {
    return this._planes.length;
  }
  get boundingRectangle() {
    if (this._boundingRectangle == null) {
      let boundingRectangle = super.boundingRectangle;
      this._boundingRectangle =
        boundingRectangle != null
          ? new FlashRectangle(
              boundingRectangle.x,
              boundingRectangle.y,
              boundingRectangle.width,
              boundingRectangle.height,
            )
          : new FlashRectangle();
    }
    return new FlashRectangle(
      this._boundingRectangle.x,
      this._boundingRectangle.y,
      this._boundingRectangle.width,
      this._boundingRectangle.height,
    );
  }
  get planes() {
    return this._visiblePlanes.slice();
  }
  constructor() {
    super();
    this._roomPlaneParser = new RoomPlaneParser();
    this._bitmapMaskParser = new RoomPlaneBitmapMaskParser();
    this._planeTypeVisibilities[RoomPlane.TYPE_UNDEFINED] = false;
    this._planeTypeVisibilities[RoomPlane.TYPE_FLOOR] = true;
    this._planeTypeVisibilities[RoomPlane.TYPE_WALL] = true;
    this._planeTypeVisibilities[RoomPlane.TYPE_LANDSCAPE] = true;
  }
  dispose() {
    super.dispose();
    this.resetRoomPlanes();
    this._planes = [];
    this._planeIndexByParserIndex.clear();
    this._visiblePlanes = [];
    this._visiblePlaneSpriteNumbers = [];
    this._roomPlaneParser?.dispose();
    this._roomPlaneParser = null;
    this._bitmapMaskParser?.dispose();
    this._bitmapMaskParser = null;
    this._roomVisualizationData?.clearCache();
    this._roomVisualizationData = null;
  }
  initialize(roomVisualizationData) {
    this.reset();
    return roomVisualizationData instanceof RoomVisualizationData
      ? ((this._roomVisualizationData = roomVisualizationData),
        this._roomVisualizationData.initializeAssetCollection(this.assetCollection),
        true)
      : false;
  }
  update(roomGeometry, lastUpdateTime, update, skipUpdate) {
    let object = this.object;
    if (object == null || roomGeometry == null) return;
    let geometryChanged = this.updateGeometry(roomGeometry);
    let model = object.getModel();
    if (model == null) return;
    let changed = false;
    if (this.updatePlaneThicknesses(model)) {
      changed = true;
    }
    if (this.updateFloorHoles(model)) {
      changed = true;
    }
    this.initializeRoomPlanes();
    changed = this.updateMasksAndColors(model);
    if (!(lastUpdateTime < this._lastUpdateTime + this._textureUpdateInterval && !geometryChanged && !changed)) {
      if (this.updatePlaneTexturesAndVisibilities(model)) {
        changed = true;
      }
      if (this.updatePlanes(roomGeometry, geometryChanged, lastUpdateTime)) {
        changed = true;
      }
      if (changed) {
        for (let i = 0; i < this._visiblePlanes.length; i++) {
          let spriteNumber = this._visiblePlaneSpriteNumbers[i] ?? -1;
          let sprite = this.getSprite(spriteNumber);
          let plane = this._visiblePlanes[i] ?? null;
          if (sprite == null || plane == null || plane.type === RoomPlane.TYPE_LANDSCAPE) continue;
          let color = plane.color >>> 0;
          let blue = ((color & 255) * this._backgroundBlue) / 255;
          let green = (((color >> 8) & 255) * this._backgroundGreen) / 255;
          let red = (((color >> 16) & 255) * this._backgroundRed) / 255;
          color = ((((color >>> 24) & 255) << 24) | ((red & 255) << 16) | ((green & 255) << 8) | (blue & 255)) >>> 0;
          sprite.color = color;
        }
        this.increaseUpdateId();
      }
      this._modelUpdateId = model.getUpdateID();
      this._lastUpdateTime = lastUpdateTime;
    }
  }
  initializeHighlightArea(highlightAreaX, highlightAreaY, highlightAreaWidth, highlightAreaHeight, highlightFilter) {
    this.clearHighlightArea();
    this._highlightAreaX = highlightAreaX;
    this._highlightAreaY = highlightAreaY;
    this._highlightAreaWidth = highlightAreaWidth;
    this._highlightAreaHeight = highlightAreaHeight;
    this._highlightFilter = highlightFilter;
    this._roomPlaneParser?.initializeHighlightArea(
      highlightAreaX,
      highlightAreaY,
      highlightAreaWidth,
      highlightAreaHeight,
    );
    this.createPlanesAndSprites(this._planes.length);
    this.clearVisiblePlanes();
    this.reset();
  }
  clearHighlightArea() {
    this._highlightAreaX = 0;
    this._highlightAreaY = 0;
    this._highlightAreaWidth = 0;
    this._highlightAreaHeight = 0;
    let highlightPlaneCount = this._roomPlaneParser?.clearHighlightArea() ?? 0;
    let removedPlaneCount = 0;
    let planeCount = this._roomPlaneParser?.planeCount ?? 0;
    for (let i = planeCount; i < planeCount + highlightPlaneCount; i++)
      if ((this._planeIndexByParserIndex.get(i) ?? -1) !== -1) {
        removedPlaneCount++;
        this._planeIndexByParserIndex.set(i, -1);
      }
    if (removedPlaneCount > 0) {
      this._planes = this._planes.slice(0, this._planes.length - removedPlaneCount);
    }
    this.createSprites(this._planes.length);
    this.clearVisiblePlanes();
    this.reset();
  }
  reset() {
    super.reset();
    this._wallTextureType = null;
    this._floorTextureType = null;
    this._landscapeTextureType = null;
    this._planeMaskXml = null;
    this._geometryUpdateId = -1;
    this._geometryScale = 0;
    this._boundingRectangle = null;
  }
  defineSprites(startIndex = 0) {
    let length = this._planes.length;
    this.createSprites(length);
    for (let i = startIndex; i < length; i++) {
      let plane = this._planes[i] ?? null;
      let sprite = this.getSprite(i);
      if (!(sprite == null || plane == null || plane.leftSide == null || plane.rightSide == null)) {
        if (plane.type === RoomPlane.TYPE_WALL && (plane.leftSide.length < 1 || plane.rightSide.length < 1)) {
          sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
        } else {
          sprite.alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
        }
        if (plane.type === RoomPlane.TYPE_WALL) {
          sprite.tag = `plane.wall@${i + 1}`;
        } else {
          if (plane.type === RoomPlane.TYPE_FLOOR) {
            sprite.tag = `plane.floor@${i + 1}`;
          } else {
            sprite.tag = `plane@${i + 1}`;
          }
        }
        sprite.spriteType = RoomObjectSpriteType.ROOM_PLANE;
        if (this._roomPlaneParser?.isPlaneTemporaryHighlighter(i)) {
          sprite.filters = this._highlightFilter.length > 0 ? this._highlightFilter : null;
          sprite.skipMouseHandling = true;
          plane.extraDepth = -100;
          plane.isHighlighter = true;
        } else {
          sprite.filters = null;
          sprite.skipMouseHandling = false;
          plane.extraDepth = 0;
          plane.isHighlighter = false;
        }
      }
    }
  }
  initializeRoomPlanes() {
    if (this._planesInitialized) return;
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null || this._roomPlaneParser == null) return;
    if (!Number.isNaN(this._floorThicknessMultiplier)) {
      this._roomPlaneParser.floorThicknessMultiplier = this._floorThicknessMultiplier;
    }
    if (!Number.isNaN(this._wallThicknessMultiplier)) {
      this._roomPlaneParser.wallThicknessMultiplier = this._wallThicknessMultiplier;
    }
    let string = model.getString(RoomObjectVariableEnum.ROOM_PLANE_XML);
    this._roomPlaneParser.clearHighlightArea();
    if (this._roomPlaneParser.initializeFromXML(xmlFactory(string))) {
      this._roomPlaneParser.initializeHighlightArea(
        this._highlightAreaX,
        this._highlightAreaY,
        this._highlightAreaWidth,
        this._highlightAreaHeight,
      );
      this.createPlanesAndSprites();
    }
  }
  updatePlaneTextureTypes(floorTextureType, wallTextureType, landscapeTextureType) {
    if (floorTextureType !== this._floorTextureType) {
      this._floorTextureType = floorTextureType;
    } else {
      floorTextureType = null;
    }
    if (wallTextureType !== this._wallTextureType) {
      this._wallTextureType = wallTextureType;
    } else {
      wallTextureType = null;
    }
    if (landscapeTextureType !== this._landscapeTextureType) {
      this._landscapeTextureType = landscapeTextureType;
    } else {
      landscapeTextureType = null;
    }
    if (floorTextureType == null && wallTextureType == null && landscapeTextureType == null) return false;
    for (let plane of this._planes)
      if (plane.type === RoomPlane.TYPE_FLOOR && floorTextureType != null) {
        plane.id = floorTextureType;
      } else {
        if (plane.type === RoomPlane.TYPE_WALL && wallTextureType != null) {
          plane.id = wallTextureType;
        } else {
          if (plane.type === RoomPlane.TYPE_LANDSCAPE && landscapeTextureType != null) {
            plane.id = landscapeTextureType;
          }
        }
      }
    return true;
  }
  updatePlaneMasks(planeMaskXml) {
    if (planeMaskXml == null || this._bitmapMaskParser == null) return;
    this._bitmapMaskParser.initialize(xmlFactory(planeMaskXml));
    let landscapeIndices = [];
    let visibleLandscapeIndices = [];
    let visibilityChanged = false;
    for (let i = 0; i < this._planes.length; i++) {
      let plane = this._planes[i];
      if (plane != null) {
        plane.resetBitmapMasks();
        if (plane.type === RoomPlane.TYPE_LANDSCAPE) {
          landscapeIndices.push(i);
        }
      }
    }
    for (let i = 0; i < this._bitmapMaskParser.maskCount; i++) {
      let maskType = this._bitmapMaskParser.getMaskType(i);
      let maskLocation = this._bitmapMaskParser.getMaskLocation(i);
      let maskCategory = this._bitmapMaskParser.getMaskCategory(i);
      if (!(maskType == null || maskLocation == null))
        for (let j = 0; j < this._planes.length; j++) {
          let maskPlane = this._planes[j];
          if (
            maskPlane == null ||
            (maskPlane.type !== RoomPlane.TYPE_WALL && maskPlane.type !== RoomPlane.TYPE_LANDSCAPE) ||
            maskPlane.location == null ||
            maskPlane.normal == null
          )
            continue;
          let maskOffset = Vector3d.dif(maskLocation, maskPlane.location);
          if (
            maskOffset == null ||
            Math.abs(Vector3d.scalarProjection(maskOffset, maskPlane.normal)) >= 0.01 ||
            maskPlane.leftSide == null ||
            maskPlane.rightSide == null
          )
            continue;
          let leftSideLoc = Vector3d.scalarProjection(maskOffset, maskPlane.leftSide);
          let rightSideLoc = Vector3d.scalarProjection(maskOffset, maskPlane.rightSide);
          if (
            maskPlane.type === RoomPlane.TYPE_WALL ||
            (maskPlane.type === RoomPlane.TYPE_LANDSCAPE && maskCategory === RoomPlaneBitmapMaskData.MASK_CATEGORY_HOLE)
          ) {
            maskPlane.addBitmapMask(maskType, leftSideLoc, rightSideLoc);
          } else {
            if (maskPlane.type === RoomPlane.TYPE_LANDSCAPE) {
              if (!maskPlane.canBeVisible) {
                visibilityChanged = true;
              }
              maskPlane.canBeVisible = true;
              visibleLandscapeIndices.push(j);
            }
          }
        }
    }
    for (let landscapeIndex of landscapeIndices) {
      if (visibleLandscapeIndices.indexOf(landscapeIndex) >= 0) continue;
      let landscapePlane = this._planes[landscapeIndex] ?? null;
      if (landscapePlane != null) {
        landscapePlane.canBeVisible = false;
        visibilityChanged = true;
      }
    }
    if (visibilityChanged) {
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
  }
  updatePlanes(roomGeometry, geometryChanged, time) {
    if (this.object == null || roomGeometry == null) return false;
    this._assetNameVersion++;
    if (geometryChanged) {
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
    let planes = this._visiblePlanes.length === 0 ? this._planes : this._visiblePlanes;
    let useVisiblePlanes = this._visiblePlanes.length > 0;
    let changed = false;
    for (let i = 0; i < planes.length; i++) {
      let spriteNumber = i;
      if (useVisiblePlanes) {
        spriteNumber = this._visiblePlaneSpriteNumbers[i] ?? i;
      }
      let sprite = this.getSprite(spriteNumber);
      if (sprite == null) continue;
      let plane = planes[i] ?? null;
      if (plane != null) {
        sprite.planeId = plane.uniqueId;
        if (plane.update(roomGeometry, time)) {
          if (plane.visible) {
            let depth = plane.relativeDepth + this.floorRelativeDepth + Number(spriteNumber) / 1e3;
            if (plane.type !== RoomPlane.TYPE_FLOOR) {
              depth = plane.relativeDepth + this.wallRelativeDepth + Number(spriteNumber) / 1e3;
              if ((plane.leftSide?.length ?? 0) < 1 || (plane.rightSide?.length ?? 0) < 1) {
                depth += RoomVisualization.ROOM_DEPTH_OFFSET * 0.5;
              }
            }
            this.updateSprite(sprite, plane, `plane ${spriteNumber} ${roomGeometry.scale}`, depth);
          }
          changed = true;
        }
        let visible = plane.visible && (this._planeTypeVisibilities[plane.type] ?? false);
        if (sprite.visible !== visible) {
          sprite.visible = visible;
          changed = true;
        }
        if (sprite.visible && !useVisiblePlanes) {
          this._visiblePlanes.push(plane);
          this._visiblePlaneSpriteNumbers.push(i);
        }
      } else {
        sprite.planeId = 0;
        if (sprite.visible) {
          sprite.visible = false;
          changed = true;
        }
      }
    }
    return changed;
  }
  resetRoomPlanes() {
    this.clearPlaneSprites();
    for (let plane of this._planes) plane.dispose();
    this._planeTextureCache.dispose();
    this._planes = [];
    this._planeIndexByParserIndex = new Map();
    this._planesInitialized = false;
    this.clearVisiblePlanes();
    this._assetNameVersion += 1;
    this.reset();
  }
  clearPlaneSprites() {
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (!(sprite == null || sprite.spriteType !== RoomObjectSpriteType.ROOM_PLANE)) {
        sprite.asset = null;
        sprite.nativeTexture = null;
        sprite.visible = false;
        sprite.planeId = 0;
        sprite.assetName = "";
      }
    }
    this.increaseUpdateId();
  }
  clearVisiblePlanes() {
    this._visiblePlanes = [];
    this._visiblePlaneSpriteNumbers = [];
  }
  createPlanesAndSprites(startIndex = 0) {
    let landscapeWidth = this.getLandscapeWidth();
    let landscapeHeight = this.getLandscapeHeight();
    let landscapeOffset = 0;
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null || this._roomPlaneParser == null || this._roomVisualizationData == null) return;
    let randomSeed = model.getNumber(RoomObjectVariableEnum.ROOM_RANDOM_SEED) | 0;
    for (let i = startIndex; i < this._roomPlaneParser.planeCount; i++) {
      this._planeIndexByParserIndex.set(i, -1);
      let planeLocation = this._roomPlaneParser.getPlaneLocation(i);
      let planeLeftSide = this._roomPlaneParser.getPlaneLeftSide(i);
      let planeRightSide = this._roomPlaneParser.getPlaneRightSide(i);
      let planeSecondaryNormals = this._roomPlaneParser.getPlaneSecondaryNormals(i);
      let planeType = this._roomPlaneParser.getPlaneType(i);
      if (planeLocation == null || planeLeftSide == null || planeRightSide == null) return;
      let planeNormal = Vector3d.crossProduct(planeLeftSide, planeRightSide);
      randomSeed = (randomSeed * 7613 + 517) | 0;
      let roomPlane = null;
      if (planeType === RoomPlaneData.PLANE_FLOOR) {
        let floorX = planeLocation.x + planeLeftSide.x + 0.5;
        let floorY = planeLocation.y + planeRightSide.y + 0.5;
        let fractionX = Math.trunc(floorX) - floorX;
        let fractionY = Math.trunc(floorY) - floorY;
        roomPlane = new RoomPlane(
          object.getLocation(),
          planeLocation,
          planeLeftSide,
          planeRightSide,
          RoomPlane.TYPE_FLOOR,
          true,
          planeSecondaryNormals,
          randomSeed,
          -fractionX,
          -fractionY,
        );
        if ((planeNormal?.z ?? 0) !== 0) {
          roomPlane.color = RoomVisualization.FLOOR_COLOR;
        } else {
          roomPlane.color =
            (planeNormal?.x ?? 0) !== 0 ? RoomVisualization.FLOOR_COLOR_RIGHT : RoomVisualization.FLOOR_COLOR_LEFT;
        }
        roomPlane.rasterizer = this._roomVisualizationData.floorRasterizer;
      } else if (planeType === RoomPlaneData.PLANE_WALL) {
        roomPlane = new RoomPlane(
          object.getLocation(),
          planeLocation,
          planeLeftSide,
          planeRightSide,
          RoomPlane.TYPE_WALL,
          true,
          planeSecondaryNormals,
          randomSeed,
        );
        if (planeLeftSide.length < 1 || planeRightSide.length < 1) {
          roomPlane.hasTexture = false;
        }
        if ((planeNormal?.x ?? 0) === 0 && (planeNormal?.y ?? 0) === 0) {
          roomPlane.color = RoomVisualization.WALL_COLOR_BORDER;
        } else {
          if ((planeNormal?.y ?? 0) > 0) {
            roomPlane.color = RoomVisualization.WALL_COLOR_TOP;
          } else {
            if ((planeNormal?.y ?? 0) === 0) {
              roomPlane.color = RoomVisualization.WALL_COLOR_SIDE;
            } else {
              roomPlane.color = RoomVisualization.WALL_COLOR_BOTTOM;
            }
          }
        }
        roomPlane.rasterizer = this._roomVisualizationData.wallRasterizer;
      } else {
        if (planeType === RoomPlaneData.PLANE_LANDSCAPE) {
          roomPlane = new RoomPlane(
            object.getLocation(),
            planeLocation,
            planeLeftSide,
            planeRightSide,
            RoomPlane.TYPE_LANDSCAPE,
            true,
            planeSecondaryNormals,
            randomSeed,
            landscapeOffset,
            0,
            landscapeWidth,
            landscapeHeight,
          );
          if ((planeNormal?.y ?? 0) > 0) {
            roomPlane.color = RoomVisualization.LANDSCAPE_COLOR_TOP;
          } else {
            if ((planeNormal?.y ?? 0) === 0) {
              roomPlane.color = RoomVisualization.LANDSCAPE_COLOR_SIDE;
            } else {
              roomPlane.color = RoomVisualization.LANDSCAPE_COLOR_BOTTOM;
            }
          }
          roomPlane.rasterizer = this._roomVisualizationData.landscapeRasterizer;
          landscapeOffset += planeLeftSide.length;
        } else {
          if (planeType === RoomPlaneData.PLANE_BILLBOARD) {
            roomPlane = new RoomPlane(
              object.getLocation(),
              planeLocation,
              planeLeftSide,
              planeRightSide,
              RoomPlane.TYPE_WALL,
              true,
              planeSecondaryNormals,
              randomSeed,
            );
            if (planeLeftSide.length < 1 || planeRightSide.length < 1) {
              roomPlane.hasTexture = false;
            }
            if ((planeNormal?.x ?? 0) === 0 && (planeNormal?.y ?? 0) === 0) {
              roomPlane.color = RoomVisualization.WALL_COLOR_BORDER;
            } else {
              if ((planeNormal?.y ?? 0) > 0) {
                roomPlane.color = RoomVisualization.WALL_COLOR_TOP;
              } else {
                if ((planeNormal?.y ?? 0) === 0) {
                  roomPlane.color = RoomVisualization.WALL_COLOR_SIDE;
                } else {
                  roomPlane.color = RoomVisualization.WALL_COLOR_BOTTOM;
                }
              }
            }
            roomPlane.rasterizer = this._roomVisualizationData.wallAdRasterizr;
          }
        }
      }
      if (roomPlane != null) {
        roomPlane.maskManager = this._roomVisualizationData.maskManager;
        roomPlane.textureCache = this._planeTextureCache;
        for (let j = 0; j < this._roomPlaneParser.getPlaneMaskCount(i); j++)
          roomPlane.addRectangleMask(
            this._roomPlaneParser.getPlaneMaskLeftSideLoc(i, j),
            this._roomPlaneParser.getPlaneMaskRightSideLoc(i, j),
            this._roomPlaneParser.getPlaneMaskLeftSideLength(i, j),
            this._roomPlaneParser.getPlaneMaskRightSideLength(i, j),
          );
        this._planeIndexByParserIndex.set(i, this._planes.length);
        this._planes.push(roomPlane);
      }
    }
    this._planesInitialized = true;
    this.defineSprites(startIndex);
  }
  getLandscapeWidth() {
    let width = 0;
    if (this._roomPlaneParser == null) return width;
    for (let i = 0; i < this._roomPlaneParser.planeCount; i++)
      if (this._roomPlaneParser.getPlaneType(i) === RoomPlaneData.PLANE_LANDSCAPE) {
        width += this._roomPlaneParser.getPlaneLeftSide(i)?.length ?? 0;
      }
    return width;
  }
  getLandscapeHeight() {
    let height = 0;
    if (this._roomPlaneParser == null) return height;
    for (let i = 0; i < this._roomPlaneParser.planeCount; i++) {
      if (this._roomPlaneParser.getPlaneType(i) !== RoomPlaneData.PLANE_LANDSCAPE) continue;
      let length = this._roomPlaneParser.getPlaneRightSide(i)?.length ?? 0;
      if (length > height) {
        height = length;
      }
    }
    if (height > 5) {
      height = 5;
    }
    return height;
  }
  updateGeometry(roomGeometry) {
    let changed = false;
    if (roomGeometry.updateId !== this._geometryUpdateId) {
      this._geometryUpdateId = roomGeometry.updateId;
      this._boundingRectangle = null;
      let direction = roomGeometry.direction;
      if (
        direction != null &&
        (direction.x !== this._directionX ||
          direction.y !== this._directionY ||
          direction.z !== this._directionZ ||
          roomGeometry.scale !== this._geometryScale)
      ) {
        this._directionX = direction.x;
        this._directionY = direction.y;
        this._directionZ = direction.z;
        this._geometryScale = roomGeometry.scale;
        changed = true;
      }
    }
    return changed;
  }
  updateMasksAndColors(roomObjectModel) {
    let changed = false;
    if (this._modelUpdateId !== roomObjectModel.getUpdateID()) {
      let string = roomObjectModel.getString(RoomObjectVariableEnum.ROOM_PLANE_MASK_XML);
      if (string !== this._planeMaskXml) {
        this.updatePlaneMasks(string);
        this._planeMaskXml = string;
        changed = true;
      }
      let backgroundColor = roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR) >>> 0;
      if (backgroundColor !== this._backgroundColor) {
        this._backgroundColor = backgroundColor;
        this._backgroundBlue = this._backgroundColor & 255;
        this._backgroundGreen = (this._backgroundColor >> 8) & 255;
        this._backgroundRed = (this._backgroundColor >> 16) & 255;
        changed = true;
      }
    }
    return changed;
  }
  updatePlaneTexturesAndVisibilities(roomObjectModel) {
    return this._modelUpdateId !== roomObjectModel.getUpdateID()
      ? (this.updatePlaneTextureTypes(
          roomObjectModel.getString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE),
          roomObjectModel.getString(RoomObjectVariableEnum.ROOM_WALL_TYPE),
          roomObjectModel.getString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE),
        ),
        this.updatePlaneTypeVisibilities(
          !!roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY),
          !!roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY),
          !!roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY),
        ),
        true)
      : false;
  }
  updatePlaneThicknesses(roomObjectModel) {
    if (this._modelUpdateId !== roomObjectModel.getUpdateID()) {
      let number = roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_FLOOR_THICKNESS_MULTIPLIER);
      let wallThicknessMultiplier = roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_WALL_THICKNESS_MULTIPLIER);
      if (
        !Number.isNaN(number) &&
        !Number.isNaN(wallThicknessMultiplier) &&
        (number !== this._floorThicknessMultiplier || wallThicknessMultiplier !== this._wallThicknessMultiplier)
      ) {
        this._floorThicknessMultiplier = number;
        this._wallThicknessMultiplier = wallThicknessMultiplier;
        this.resetRoomPlanes();
        return true;
      }
    }
    return false;
  }
  updateFloorHoles(roomObjectModel) {
    if (this._modelUpdateId !== roomObjectModel.getUpdateID()) {
      let number = roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_FLOOR_HOLE_UPDATE_TIME);
      if (!Number.isNaN(number) && number !== this._floorHoleUpdateTime) {
        this._floorHoleUpdateTime = number;
        this.resetRoomPlanes();
        return true;
      }
    }
    return false;
  }
  updatePlaneTypeVisibilities(floorVisible, wallVisible, landscapeVisible) {
    if (
      floorVisible !== this._planeTypeVisibilities[RoomPlane.TYPE_FLOOR] ||
      wallVisible !== this._planeTypeVisibilities[RoomPlane.TYPE_WALL] ||
      landscapeVisible !== this._planeTypeVisibilities[RoomPlane.TYPE_LANDSCAPE]
    ) {
      this._planeTypeVisibilities[RoomPlane.TYPE_FLOOR] = floorVisible;
      this._planeTypeVisibilities[RoomPlane.TYPE_WALL] = wallVisible;
      this._planeTypeVisibilities[RoomPlane.TYPE_LANDSCAPE] = landscapeVisible;
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
  }
  updateSprite(roomObjectSprite, roomPlane, assetName, relativeDepth) {
    let offset = roomPlane.offset;
    roomObjectSprite.offsetX = -offset.x;
    roomObjectSprite.offsetY = -offset.y;
    roomObjectSprite.relativeDepth = relativeDepth;
    roomObjectSprite.color = roomPlane.color;
    roomObjectSprite.asset = null;
    roomObjectSprite.nativeTexture = roomPlane.nativeTexture;
    roomObjectSprite.assetName = `${assetName}_${this._assetNameVersion}`;
  }
};
