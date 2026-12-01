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
      let e = super.boundingRectangle;
      this._boundingRectangle = e != null ? new FlashRectangle(e.x, e.y, e.width, e.height) : new FlashRectangle();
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
  initialize(e) {
    this.reset();
    return e instanceof RoomVisualizationData
      ? ((this._roomVisualizationData = e),
        this._roomVisualizationData.initializeAssetCollection(this.assetCollection),
        true)
      : false;
  }
  update(e, t, r, a) {
    let s = this.object;
    if (s == null || e == null) return;
    let o = this.updateGeometry(e);
    let d = s.getModel();
    if (d == null) return;
    let c = false;
    if (this.updatePlaneThicknesses(d)) {
      c = true;
    }
    if (this.updateFloorHoles(d)) {
      c = true;
    }
    this.initializeRoomPlanes();
    c = this.updateMasksAndColors(d);
    if (!(t < this._lastUpdateTime + this._textureUpdateInterval && !o && !c)) {
      if (this.updatePlaneTexturesAndVisibilities(d)) {
        c = true;
      }
      if (this.updatePlanes(e, o, t)) {
        c = true;
      }
      if (c) {
        for (let f = 0; f < this._visiblePlanes.length; f++) {
          let l = this._visiblePlaneSpriteNumbers[f] ?? -1;
          let b = this.getSprite(l);
          let _ = this._visiblePlanes[f] ?? null;
          if (b == null || _ == null || _.type === RoomPlane.TYPE_LANDSCAPE) continue;
          let u = _.color >>> 0;
          let p = ((u & 255) * this._backgroundBlue) / 255;
          let m = (((u >> 8) & 255) * this._backgroundGreen) / 255;
          let v = (((u >> 16) & 255) * this._backgroundRed) / 255;
          u = ((((u >>> 24) & 255) << 24) | ((v & 255) << 16) | ((m & 255) << 8) | (p & 255)) >>> 0;
          b.color = u;
        }
        this.increaseUpdateId();
      }
      this._modelUpdateId = d.getUpdateID();
      this._lastUpdateTime = t;
    }
  }
  initializeHighlightArea(e, t, r, a, s) {
    this.clearHighlightArea();
    this._highlightAreaX = e;
    this._highlightAreaY = t;
    this._highlightAreaWidth = r;
    this._highlightAreaHeight = a;
    this._highlightFilter = s;
    this._roomPlaneParser?.initializeHighlightArea(e, t, r, a);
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
    let r = this._roomPlaneParser?.planeCount ?? 0;
    for (let a = r; a < r + e; a++)
      if ((this._planeIndexByParserIndex.get(a) ?? -1) !== -1) {
        t++;
        this._planeIndexByParserIndex.set(a, -1);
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
    let t = this._planes.length;
    this.createSprites(t);
    for (let r = e; r < t; r++) {
      let a = this._planes[r] ?? null;
      let s = this.getSprite(r);
      if (!(s == null || a == null || a.leftSide == null || a.rightSide == null)) {
        if (a.type === RoomPlane.TYPE_WALL && (a.leftSide.length < 1 || a.rightSide.length < 1)) {
          s.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
        } else {
          s.alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
        }
        if (a.type === RoomPlane.TYPE_WALL) {
          s.tag = `plane.wall@${r + 1}`;
        } else {
          if (a.type === RoomPlane.TYPE_FLOOR) {
            s.tag = `plane.floor@${r + 1}`;
          } else {
            s.tag = `plane@${r + 1}`;
          }
        }
        s.spriteType = RoomObjectSpriteType.ROOM_PLANE;
        if (this._roomPlaneParser?.isPlaneTemporaryHighlighter(r)) {
          s.filters = this._highlightFilter.length > 0 ? this._highlightFilter : null;
          s.skipMouseHandling = true;
          a.extraDepth = -100;
          a.isHighlighter = true;
        } else {
          s.filters = null;
          s.skipMouseHandling = false;
          a.extraDepth = 0;
          a.isHighlighter = false;
        }
      }
    }
  }
  initializeRoomPlanes() {
    if (this._planesInitialized) return;
    let e = this.object;
    let t = e?.getModel();
    if (e == null || t == null || this._roomPlaneParser == null) return;
    if (!Number.isNaN(this._floorThicknessMultiplier)) {
      this._roomPlaneParser.floorThicknessMultiplier = this._floorThicknessMultiplier;
    }
    if (!Number.isNaN(this._wallThicknessMultiplier)) {
      this._roomPlaneParser.wallThicknessMultiplier = this._wallThicknessMultiplier;
    }
    let r = t.getString(RoomObjectVariableEnum.ROOM_PLANE_XML);
    this._roomPlaneParser.clearHighlightArea();
    if (this._roomPlaneParser.initializeFromXML(xmlFactory(r))) {
      this._roomPlaneParser.initializeHighlightArea(
        this._highlightAreaX,
        this._highlightAreaY,
        this._highlightAreaWidth,
        this._highlightAreaHeight,
      );
      this.createPlanesAndSprites();
    }
  }
  updatePlaneTextureTypes(e, t, r) {
    if (e !== this._floorTextureType) {
      this._floorTextureType = e;
    } else {
      e = null;
    }
    if (t !== this._wallTextureType) {
      this._wallTextureType = t;
    } else {
      t = null;
    }
    if (r !== this._landscapeTextureType) {
      this._landscapeTextureType = r;
    } else {
      r = null;
    }
    if (e == null && t == null && r == null) return false;
    for (let a of this._planes)
      if (a.type === RoomPlane.TYPE_FLOOR && e != null) {
        a.id = e;
      } else {
        if (a.type === RoomPlane.TYPE_WALL && t != null) {
          a.id = t;
        } else {
          if (a.type === RoomPlane.TYPE_LANDSCAPE && r != null) {
            a.id = r;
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
    for (let s = 0; s < this._planes.length; s++) {
      let o = this._planes[s];
      if (o != null) {
        o.resetBitmapMasks();
        if (o.type === RoomPlane.TYPE_LANDSCAPE) {
          t.push(s);
        }
      }
    }
    for (let s = 0; s < this._bitmapMaskParser.maskCount; s++) {
      let o = this._bitmapMaskParser.getMaskType(s);
      let d = this._bitmapMaskParser.getMaskLocation(s);
      let c = this._bitmapMaskParser.getMaskCategory(s);
      if (!(o == null || d == null))
        for (let f = 0; f < this._planes.length; f++) {
          let l = this._planes[f];
          if (
            l == null ||
            (l.type !== RoomPlane.TYPE_WALL && l.type !== RoomPlane.TYPE_LANDSCAPE) ||
            l.location == null ||
            l.normal == null
          )
            continue;
          let b = Vector3d.dif(d, l.location);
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
            (l.type === RoomPlane.TYPE_LANDSCAPE && c === RoomPlaneBitmapMaskData.MASK_CATEGORY_HOLE)
          ) {
            l.addBitmapMask(o, u, p);
          } else {
            if (l.type === RoomPlane.TYPE_LANDSCAPE) {
              if (!l.canBeVisible) {
                a = true;
              }
              l.canBeVisible = true;
              r.push(f);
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
  updatePlanes(e, t, r) {
    if (this.object == null || e == null) return false;
    this._assetNameVersion++;
    if (t) {
      this._visiblePlanes = [];
      this._visiblePlaneSpriteNumbers = [];
    }
    let a = this._visiblePlanes.length === 0 ? this._planes : this._visiblePlanes;
    let s = this._visiblePlanes.length > 0;
    let o = false;
    for (let d = 0; d < a.length; d++) {
      let c = d;
      if (s) {
        c = this._visiblePlaneSpriteNumbers[d] ?? d;
      }
      let f = this.getSprite(c);
      if (f == null) continue;
      let l = a[d] ?? null;
      if (l != null) {
        f.planeId = l.uniqueId;
        if (l.update(e, r)) {
          if (l.visible) {
            let _ = l.relativeDepth + this.floorRelativeDepth + Number(c) / 1e3;
            if (l.type !== RoomPlane.TYPE_FLOOR) {
              _ = l.relativeDepth + this.wallRelativeDepth + Number(c) / 1e3;
              if ((l.leftSide?.length ?? 0) < 1 || (l.rightSide?.length ?? 0) < 1) {
                _ += RoomVisualization.ROOM_DEPTH_OFFSET * 0.5;
              }
            }
            this.updateSprite(f, l, `plane ${c} ${e.scale}`, _);
          }
          o = true;
        }
        let b = l.visible && (this._planeTypeVisibilities[l.type] ?? false);
        if (f.visible !== b) {
          f.visible = b;
          o = true;
        }
        if (f.visible && !s) {
          this._visiblePlanes.push(l);
          this._visiblePlaneSpriteNumbers.push(d);
        }
      } else {
        f.planeId = 0;
        if (f.visible) {
          f.visible = false;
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
    for (let e = 0; e < this.spriteCount; e++) {
      let t = this.getSprite(e);
      if (!(t == null || t.spriteType !== RoomObjectSpriteType.ROOM_PLANE)) {
        t.asset = null;
        t.nativeTexture = null;
        t.visible = false;
        t.planeId = 0;
        t.assetName = "";
      }
    }
    this.increaseUpdateId();
  }
  clearVisiblePlanes() {
    this._visiblePlanes = [];
    this._visiblePlaneSpriteNumbers = [];
  }
  createPlanesAndSprites(e = 0) {
    let t = this.getLandscapeWidth();
    let r = this.getLandscapeHeight();
    let a = 0;
    let s = this.object;
    let o = s?.getModel();
    if (s == null || o == null || this._roomPlaneParser == null || this._roomVisualizationData == null) return;
    let d = o.getNumber(RoomObjectVariableEnum.ROOM_RANDOM_SEED) | 0;
    for (let c = e; c < this._roomPlaneParser.planeCount; c++) {
      this._planeIndexByParserIndex.set(c, -1);
      let f = this._roomPlaneParser.getPlaneLocation(c);
      let l = this._roomPlaneParser.getPlaneLeftSide(c);
      let b = this._roomPlaneParser.getPlaneRightSide(c);
      let _ = this._roomPlaneParser.getPlaneSecondaryNormals(c);
      let u = this._roomPlaneParser.getPlaneType(c);
      if (f == null || l == null || b == null) return;
      let p = Vector3d.crossProduct(l, b);
      d = (d * 7613 + 517) | 0;
      let m = null;
      if (u === RoomPlaneData.PLANE_FLOOR) {
        let v = f.x + l.x + 0.5;
        let w = f.y + b.y + 0.5;
        let I = Math.trunc(v) - v;
        let C = Math.trunc(w) - w;
        m = new RoomPlane(s.getLocation(), f, l, b, RoomPlane.TYPE_FLOOR, true, _, d, -I, -C);
        if ((p?.z ?? 0) !== 0) {
          m.color = RoomVisualization.FLOOR_COLOR;
        } else {
          m.color = (p?.x ?? 0) !== 0 ? RoomVisualization.FLOOR_COLOR_RIGHT : RoomVisualization.FLOOR_COLOR_LEFT;
        }
        m.rasterizer = this._roomVisualizationData.floorRasterizer;
      } else if (u === RoomPlaneData.PLANE_WALL) {
        m = new RoomPlane(s.getLocation(), f, l, b, RoomPlane.TYPE_WALL, true, _, d);
        if (l.length < 1 || b.length < 1) {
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
        if (u === RoomPlaneData.PLANE_LANDSCAPE) {
          m = new RoomPlane(s.getLocation(), f, l, b, RoomPlane.TYPE_LANDSCAPE, true, _, d, a, 0, t, r);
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
          a += l.length;
        } else {
          if (u === RoomPlaneData.PLANE_BILLBOARD) {
            m = new RoomPlane(s.getLocation(), f, l, b, RoomPlane.TYPE_WALL, true, _, d);
            if (l.length < 1 || b.length < 1) {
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
        for (let v = 0; v < this._roomPlaneParser.getPlaneMaskCount(c); v++)
          m.addRectangleMask(
            this._roomPlaneParser.getPlaneMaskLeftSideLoc(c, v),
            this._roomPlaneParser.getPlaneMaskRightSideLoc(c, v),
            this._roomPlaneParser.getPlaneMaskLeftSideLength(c, v),
            this._roomPlaneParser.getPlaneMaskRightSideLength(c, v),
          );
        this._planeIndexByParserIndex.set(c, this._planes.length);
        this._planes.push(m);
      }
    }
    this._planesInitialized = true;
    this.defineSprites(e);
  }
  getLandscapeWidth() {
    let e = 0;
    if (this._roomPlaneParser == null) return e;
    for (let t = 0; t < this._roomPlaneParser.planeCount; t++)
      if (this._roomPlaneParser.getPlaneType(t) === RoomPlaneData.PLANE_LANDSCAPE) {
        e += this._roomPlaneParser.getPlaneLeftSide(t)?.length ?? 0;
      }
    return e;
  }
  getLandscapeHeight() {
    let e = 0;
    if (this._roomPlaneParser == null) return e;
    for (let t = 0; t < this._roomPlaneParser.planeCount; t++) {
      if (this._roomPlaneParser.getPlaneType(t) !== RoomPlaneData.PLANE_LANDSCAPE) continue;
      let r = this._roomPlaneParser.getPlaneRightSide(t)?.length ?? 0;
      if (r > e) {
        e = r;
      }
    }
    if (e > 5) {
      e = 5;
    }
    return e;
  }
  updateGeometry(e) {
    let t = false;
    if (e.updateId !== this._geometryUpdateId) {
      this._geometryUpdateId = e.updateId;
      this._boundingRectangle = null;
      let r = e.direction;
      if (
        r != null &&
        (r.x !== this._directionX ||
          r.y !== this._directionY ||
          r.z !== this._directionZ ||
          e.scale !== this._geometryScale)
      ) {
        this._directionX = r.x;
        this._directionY = r.y;
        this._directionZ = r.z;
        this._geometryScale = e.scale;
        t = true;
      }
    }
    return t;
  }
  updateMasksAndColors(e) {
    let t = false;
    if (this._modelUpdateId !== e.getUpdateID()) {
      let r = e.getString(RoomObjectVariableEnum.ROOM_PLANE_MASK_XML);
      if (r !== this._planeMaskXml) {
        this.updatePlaneMasks(r);
        this._planeMaskXml = r;
        t = true;
      }
      let a = e.getNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR) >>> 0;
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
  updatePlaneTexturesAndVisibilities(e) {
    return this._modelUpdateId !== e.getUpdateID()
      ? (this.updatePlaneTextureTypes(
          e.getString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE),
          e.getString(RoomObjectVariableEnum.ROOM_WALL_TYPE),
          e.getString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE),
        ),
        this.updatePlaneTypeVisibilities(
          !!e.getNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY),
          !!e.getNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY),
          !!e.getNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY),
        ),
        true)
      : false;
  }
  updatePlaneThicknesses(e) {
    if (this._modelUpdateId !== e.getUpdateID()) {
      let t = e.getNumber(RoomObjectVariableEnum.ROOM_FLOOR_THICKNESS_MULTIPLIER);
      let r = e.getNumber(RoomObjectVariableEnum.ROOM_WALL_THICKNESS_MULTIPLIER);
      if (
        !Number.isNaN(t) &&
        !Number.isNaN(r) &&
        (t !== this._floorThicknessMultiplier || r !== this._wallThicknessMultiplier)
      ) {
        this._floorThicknessMultiplier = t;
        this._wallThicknessMultiplier = r;
        this.resetRoomPlanes();
        return true;
      }
    }
    return false;
  }
  updateFloorHoles(e) {
    if (this._modelUpdateId !== e.getUpdateID()) {
      let t = e.getNumber(RoomObjectVariableEnum.ROOM_FLOOR_HOLE_UPDATE_TIME);
      if (!Number.isNaN(t) && t !== this._floorHoleUpdateTime) {
        this._floorHoleUpdateTime = t;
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
  updateSprite(e, t, r, a) {
    let s = t.offset;
    e.offsetX = -s.x;
    e.offsetY = -s.y;
    e.relativeDepth = a;
    e.color = t.color;
    e.asset = null;
    e.nativeTexture = t.nativeTexture;
    e.assetName = `${r}_${this._assetNameVersion}`;
  }
};
