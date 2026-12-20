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
  update(roomGeometry, lastUpdateTime, r, a) {
    let object = this.object;
    if (object == null || roomGeometry == null) return;
    let o = this.updateGeometry(roomGeometry);
    let model = object.getModel();
    if (model == null) return;
    let c = false;
    if (this.updatePlaneThicknesses(model)) {
      c = true;
    }
    if (this.updateFloorHoles(model)) {
      c = true;
    }
    this.initializeRoomPlanes();
    c = this.updateMasksAndColors(model);
    if (!(lastUpdateTime < this._lastUpdateTime + this._textureUpdateInterval && !o && !c)) {
      if (this.updatePlaneTexturesAndVisibilities(model)) {
        c = true;
      }
      if (this.updatePlanes(roomGeometry, o, lastUpdateTime)) {
        c = true;
      }
      if (c) {
        for (let i = 0; i < this._visiblePlanes.length; i++) {
          let l = this._visiblePlaneSpriteNumbers[i] ?? -1;
          let sprite = this.getSprite(l);
          let _ = this._visiblePlanes[i] ?? null;
          if (sprite == null || _ == null || _.type === RoomPlane.TYPE_LANDSCAPE) continue;
          let u = _.color >>> 0;
          let p = ((u & 255) * this._backgroundBlue) / 255;
          let m = (((u >> 8) & 255) * this._backgroundGreen) / 255;
          let v = (((u >> 16) & 255) * this._backgroundRed) / 255;
          u = ((((u >>> 24) & 255) << 24) | ((v & 255) << 16) | ((m & 255) << 8) | (p & 255)) >>> 0;
          sprite.color = u;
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
    let e = this._roomPlaneParser?.clearHighlightArea() ?? 0;
    let t = 0;
    let planeCount = this._roomPlaneParser?.planeCount ?? 0;
    for (let i = planeCount; i < planeCount + e; i++)
      if ((this._planeIndexByParserIndex.get(i) ?? -1) !== -1) {
        t++;
        this._planeIndexByParserIndex.set(i, -1);
      }
    if (t > 0) {
      this._planes = this._planes.slice(0, this._planes.length - t);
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
  defineSprites(e = 0) {
    let length = this._planes.length;
    this.createSprites(length);
    for (let i = e; i < length; i++) {
      let a = this._planes[i] ?? null;
      let sprite = this.getSprite(i);
      if (!(sprite == null || a == null || a.leftSide == null || a.rightSide == null)) {
        if (a.type === RoomPlane.TYPE_WALL && (a.leftSide.length < 1 || a.rightSide.length < 1)) {
          sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
        } else {
          sprite.alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
        }
        if (a.type === RoomPlane.TYPE_WALL) {
          sprite.tag = `plane.wall@${i + 1}`;
        } else {
          if (a.type === RoomPlane.TYPE_FLOOR) {
            sprite.tag = `plane.floor@${i + 1}`;
          } else {
            sprite.tag = `plane@${i + 1}`;
          }
        }
        sprite.spriteType = RoomObjectSpriteType.ROOM_PLANE;
        if (this._roomPlaneParser?.isPlaneTemporaryHighlighter(i)) {
          sprite.filters = this._highlightFilter.length > 0 ? this._highlightFilter : null;
          sprite.skipMouseHandling = true;
          a.extraDepth = -100;
          a.isHighlighter = true;
        } else {
          sprite.filters = null;
          sprite.skipMouseHandling = false;
          a.extraDepth = 0;
          a.isHighlighter = false;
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
    for (let a of this._planes)
      if (a.type === RoomPlane.TYPE_FLOOR && floorTextureType != null) {
        a.id = floorTextureType;
      } else {
        if (a.type === RoomPlane.TYPE_WALL && wallTextureType != null) {
          a.id = wallTextureType;
        } else {
          if (a.type === RoomPlane.TYPE_LANDSCAPE && landscapeTextureType != null) {
            a.id = landscapeTextureType;
          }
        }
      }
    return true;
  }
  updatePlaneMasks(e) {
    if (e == null || this._bitmapMaskParser == null) return;
    this._bitmapMaskParser.initialize(xmlFactory(e));
    let t = [];
    let r = [];
    let a = false;
    for (let i = 0; i < this._planes.length; i++) {
      let o = this._planes[i];
      if (o != null) {
        o.resetBitmapMasks();
        if (o.type === RoomPlane.TYPE_LANDSCAPE) {
          t.push(i);
        }
      }
    }
    for (let i = 0; i < this._bitmapMaskParser.maskCount; i++) {
      let maskType = this._bitmapMaskParser.getMaskType(i);
      let maskLocation = this._bitmapMaskParser.getMaskLocation(i);
      let maskCategory = this._bitmapMaskParser.getMaskCategory(i);
      if (!(maskType == null || maskLocation == null))
        for (let j = 0; j < this._planes.length; j++) {
          let l = this._planes[j];
          if (
            l == null ||
            (l.type !== RoomPlane.TYPE_WALL && l.type !== RoomPlane.TYPE_LANDSCAPE) ||
            l.location == null ||
            l.normal == null
          )
            continue;
          let b = Vector3d.dif(maskLocation, l.location);
          if (
            b == null ||
            Math.abs(Vector3d.scalarProjection(b, l.normal)) >= 0.01 ||
            l.leftSide == null ||
            l.rightSide == null
          )
            continue;
          let u = Vector3d.scalarProjection(b, l.leftSide);
          let p = Vector3d.scalarProjection(b, l.rightSide);
          if (
            l.type === RoomPlane.TYPE_WALL ||
            (l.type === RoomPlane.TYPE_LANDSCAPE && maskCategory === RoomPlaneBitmapMaskData.MASK_CATEGORY_HOLE)
          ) {
            l.addBitmapMask(maskType, u, p);
          } else {
            if (l.type === RoomPlane.TYPE_LANDSCAPE) {
              if (!l.canBeVisible) {
                a = true;
              }
              l.canBeVisible = true;
              r.push(j);
            }
          }
        }
    }
    for (let s of t) {
      if (r.indexOf(s) >= 0) continue;
      let o = this._planes[s] ?? null;
      if (o != null) {
        o.canBeVisible = false;
        a = true;
      }
    }
    if (a) {
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
  }
  updatePlanes(roomGeometry, t, r) {
    if (this.object == null || roomGeometry == null) return false;
    this._assetNameVersion++;
    if (t) {
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
    let a = this._visiblePlanes.length === 0 ? this._planes : this._visiblePlanes;
    let s = this._visiblePlanes.length > 0;
    let o = false;
    for (let i = 0; i < a.length; i++) {
      let c = i;
      if (s) {
        c = this._visiblePlaneSpriteNumbers[i] ?? i;
      }
      let sprite = this.getSprite(c);
      if (sprite == null) continue;
      let l = a[i] ?? null;
      if (l != null) {
        sprite.planeId = l.uniqueId;
        if (l.update(roomGeometry, r)) {
          if (l.visible) {
            let _ = l.relativeDepth + this.floorRelativeDepth + Number(c) / 1e3;
            if (l.type !== RoomPlane.TYPE_FLOOR) {
              _ = l.relativeDepth + this.wallRelativeDepth + Number(c) / 1e3;
              if ((l.leftSide?.length ?? 0) < 1 || (l.rightSide?.length ?? 0) < 1) {
                _ += RoomVisualization.ROOM_DEPTH_OFFSET * 0.5;
              }
            }
            this.updateSprite(sprite, l, `plane ${c} ${roomGeometry.scale}`, _);
          }
          o = true;
        }
        let b = l.visible && (this._planeTypeVisibilities[l.type] ?? false);
        if (sprite.visible !== b) {
          sprite.visible = b;
          o = true;
        }
        if (sprite.visible && !s) {
          this._visiblePlanes.push(l);
          this._visiblePlaneSpriteNumbers.push(i);
        }
      } else {
        sprite.planeId = 0;
        if (sprite.visible) {
          sprite.visible = false;
          o = true;
        }
      }
    }
    return o;
  }
  resetRoomPlanes() {
    this.clearPlaneSprites();
    for (let e of this._planes) e.dispose();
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
  createPlanesAndSprites(e = 0) {
    let landscapeWidth = this.getLandscapeWidth();
    let landscapeHeight = this.getLandscapeHeight();
    let a = 0;
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null || this._roomPlaneParser == null || this._roomVisualizationData == null) return;
    let d = model.getNumber(RoomObjectVariableEnum.ROOM_RANDOM_SEED) | 0;
    for (let i = e; i < this._roomPlaneParser.planeCount; i++) {
      this._planeIndexByParserIndex.set(i, -1);
      let planeLocation = this._roomPlaneParser.getPlaneLocation(i);
      let planeLeftSide = this._roomPlaneParser.getPlaneLeftSide(i);
      let planeRightSide = this._roomPlaneParser.getPlaneRightSide(i);
      let planeSecondaryNormals = this._roomPlaneParser.getPlaneSecondaryNormals(i);
      let planeType = this._roomPlaneParser.getPlaneType(i);
      if (planeLocation == null || planeLeftSide == null || planeRightSide == null) return;
      let p = Vector3d.crossProduct(planeLeftSide, planeRightSide);
      d = (d * 7613 + 517) | 0;
      let m = null;
      if (planeType === RoomPlaneData.PLANE_FLOOR) {
        let v = planeLocation.x + planeLeftSide.x + 0.5;
        let w = planeLocation.y + planeRightSide.y + 0.5;
        let I = Math.trunc(v) - v;
        let C = Math.trunc(w) - w;
        m = new RoomPlane(
          object.getLocation(),
          planeLocation,
          planeLeftSide,
          planeRightSide,
          RoomPlane.TYPE_FLOOR,
          true,
          planeSecondaryNormals,
          d,
          -I,
          -C,
        );
        if ((p?.z ?? 0) !== 0) {
          m.color = RoomVisualization.FLOOR_COLOR;
        } else {
          m.color = (p?.x ?? 0) !== 0 ? RoomVisualization.FLOOR_COLOR_RIGHT : RoomVisualization.FLOOR_COLOR_LEFT;
        }
        m.rasterizer = this._roomVisualizationData.floorRasterizer;
      } else if (planeType === RoomPlaneData.PLANE_WALL) {
        m = new RoomPlane(
          object.getLocation(),
          planeLocation,
          planeLeftSide,
          planeRightSide,
          RoomPlane.TYPE_WALL,
          true,
          planeSecondaryNormals,
          d,
        );
        if (planeLeftSide.length < 1 || planeRightSide.length < 1) {
          m.hasTexture = false;
        }
        if ((p?.x ?? 0) === 0 && (p?.y ?? 0) === 0) {
          m.color = RoomVisualization.WALL_COLOR_BORDER;
        } else {
          if ((p?.y ?? 0) > 0) {
            m.color = RoomVisualization.WALL_COLOR_TOP;
          } else {
            if ((p?.y ?? 0) === 0) {
              m.color = RoomVisualization.WALL_COLOR_SIDE;
            } else {
              m.color = RoomVisualization.WALL_COLOR_BOTTOM;
            }
          }
        }
        m.rasterizer = this._roomVisualizationData.wallRasterizer;
      } else {
        if (planeType === RoomPlaneData.PLANE_LANDSCAPE) {
          m = new RoomPlane(
            object.getLocation(),
            planeLocation,
            planeLeftSide,
            planeRightSide,
            RoomPlane.TYPE_LANDSCAPE,
            true,
            planeSecondaryNormals,
            d,
            a,
            0,
            landscapeWidth,
            landscapeHeight,
          );
          if ((p?.y ?? 0) > 0) {
            m.color = RoomVisualization.LANDSCAPE_COLOR_TOP;
          } else {
            if ((p?.y ?? 0) === 0) {
              m.color = RoomVisualization.LANDSCAPE_COLOR_SIDE;
            } else {
              m.color = RoomVisualization.LANDSCAPE_COLOR_BOTTOM;
            }
          }
          m.rasterizer = this._roomVisualizationData.landscapeRasterizer;
          a += planeLeftSide.length;
        } else {
          if (planeType === RoomPlaneData.PLANE_BILLBOARD) {
            m = new RoomPlane(
              object.getLocation(),
              planeLocation,
              planeLeftSide,
              planeRightSide,
              RoomPlane.TYPE_WALL,
              true,
              planeSecondaryNormals,
              d,
            );
            if (planeLeftSide.length < 1 || planeRightSide.length < 1) {
              m.hasTexture = false;
            }
            if ((p?.x ?? 0) === 0 && (p?.y ?? 0) === 0) {
              m.color = RoomVisualization.WALL_COLOR_BORDER;
            } else {
              if ((p?.y ?? 0) > 0) {
                m.color = RoomVisualization.WALL_COLOR_TOP;
              } else {
                if ((p?.y ?? 0) === 0) {
                  m.color = RoomVisualization.WALL_COLOR_SIDE;
                } else {
                  m.color = RoomVisualization.WALL_COLOR_BOTTOM;
                }
              }
            }
            m.rasterizer = this._roomVisualizationData.wallAdRasterizr;
          }
        }
      }
      if (m != null) {
        m.maskManager = this._roomVisualizationData.maskManager;
        m.textureCache = this._planeTextureCache;
        for (let j = 0; j < this._roomPlaneParser.getPlaneMaskCount(i); j++)
          m.addRectangleMask(
            this._roomPlaneParser.getPlaneMaskLeftSideLoc(i, j),
            this._roomPlaneParser.getPlaneMaskRightSideLoc(i, j),
            this._roomPlaneParser.getPlaneMaskLeftSideLength(i, j),
            this._roomPlaneParser.getPlaneMaskRightSideLength(i, j),
          );
        this._planeIndexByParserIndex.set(i, this._planes.length);
        this._planes.push(m);
      }
    }
    this._planesInitialized = true;
    this.defineSprites(e);
  }
  getLandscapeWidth() {
    let e = 0;
    if (this._roomPlaneParser == null) return e;
    for (let i = 0; i < this._roomPlaneParser.planeCount; i++)
      if (this._roomPlaneParser.getPlaneType(i) === RoomPlaneData.PLANE_LANDSCAPE) {
        e += this._roomPlaneParser.getPlaneLeftSide(i)?.length ?? 0;
      }
    return e;
  }
  getLandscapeHeight() {
    let e = 0;
    if (this._roomPlaneParser == null) return e;
    for (let i = 0; i < this._roomPlaneParser.planeCount; i++) {
      if (this._roomPlaneParser.getPlaneType(i) !== RoomPlaneData.PLANE_LANDSCAPE) continue;
      let length = this._roomPlaneParser.getPlaneRightSide(i)?.length ?? 0;
      if (length > e) {
        e = length;
      }
    }
    if (e > 5) {
      e = 5;
    }
    return e;
  }
  updateGeometry(roomGeometry) {
    let t = false;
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
        t = true;
      }
    }
    return t;
  }
  updateMasksAndColors(roomObjectModel) {
    let t = false;
    if (this._modelUpdateId !== roomObjectModel.getUpdateID()) {
      let string = roomObjectModel.getString(RoomObjectVariableEnum.ROOM_PLANE_MASK_XML);
      if (string !== this._planeMaskXml) {
        this.updatePlaneMasks(string);
        this._planeMaskXml = string;
        t = true;
      }
      let a = roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR) >>> 0;
      if (a !== this._backgroundColor) {
        this._backgroundColor = a;
        this._backgroundBlue = this._backgroundColor & 255;
        this._backgroundGreen = (this._backgroundColor >> 8) & 255;
        this._backgroundRed = (this._backgroundColor >> 16) & 255;
        t = true;
      }
    }
    return t;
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
      let number2 = roomObjectModel.getNumber(RoomObjectVariableEnum.ROOM_WALL_THICKNESS_MULTIPLIER);
      if (
        !Number.isNaN(number) &&
        !Number.isNaN(number2) &&
        (number !== this._floorThicknessMultiplier || number2 !== this._wallThicknessMultiplier)
      ) {
        this._floorThicknessMultiplier = number;
        this._wallThicknessMultiplier = number2;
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
  updatePlaneTypeVisibilities(e, t, r) {
    if (
      e !== this._planeTypeVisibilities[RoomPlane.TYPE_FLOOR] ||
      t !== this._planeTypeVisibilities[RoomPlane.TYPE_WALL] ||
      r !== this._planeTypeVisibilities[RoomPlane.TYPE_LANDSCAPE]
    ) {
      this._planeTypeVisibilities[RoomPlane.TYPE_FLOOR] = e;
      this._planeTypeVisibilities[RoomPlane.TYPE_WALL] = t;
      this._planeTypeVisibilities[RoomPlane.TYPE_LANDSCAPE] = r;
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
  }
  updateSprite(roomObjectSprite, roomPlane, r, a) {
    let offset = roomPlane.offset;
    roomObjectSprite.offsetX = -offset.x;
    roomObjectSprite.offsetY = -offset.y;
    roomObjectSprite.relativeDepth = a;
    roomObjectSprite.color = roomPlane.color;
    roomObjectSprite.asset = null;
    roomObjectSprite.nativeTexture = roomPlane.nativeTexture;
    roomObjectSprite.assetName = `${r}_${this._assetNameVersion}`;
  }
};
