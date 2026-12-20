var HeightMapEditor = class HeightMapEditor {
  constructor(bcFloorPlanEditor) {
    this._bcFloorPlanEditor = bcFloorPlanEditor;
    this._bcFloorPlanEditor.heightMapBitmapElement.procedure = this.editorWindowProcedure;
    this._bcFloorPlanEditor.heightMapMouseCapturer.procedure = this.editorWindowProcedure;
    this._floorPlan = bcFloorPlanEditor.floorPlanCache;
    this._tileImageBase = this._bcFloorPlanEditor.getBitmapAsset("floor_editor_tile_base_png");
    this._tileImageEntry = this._bcFloorPlanEditor.getBitmapAsset("floor_editor_tile_entry_png");
    this._tileImageBaseLarge = this._bcFloorPlanEditor.getBitmapAsset("floor_editor_tile_base_large_png");
    this._tileImageEntryLarge = this._bcFloorPlanEditor.getBitmapAsset("floor_editor_tile_entry_large_png");
    for (let i = 0; i < HeightMapEditor.LEVELS; i += 1) {
      let r = 0.6 - (i / HeightMapEditor.LEVELS) * 0.85;
      if (r < 0) {
        r = 1 + r;
      }
      this._heigthColorMap.push(HeightMapEditor.hslToRgb(r, 1, 0.5));
      this._occupiedHeigthColorMap.push(HeightMapEditor.hslToRgb(r, 0.33, 0.4));
    }
  }
  static {
    __name(this, "HeightMapEditor");
  }
  static LEVELS = 30;
  _drawing = false;
  _drawingHeight = 0;
  _tileImageBase;
  _tileImageEntry;
  _tileImageBaseLarge;
  _tileImageEntryLarge;
  _heigthColorMap = [];
  _occupiedHeigthColorMap = [];
  _bitmapElement = null;
  _lastDrawAddress = new FlashPoint(-1e3, -1e3);
  _floorPlan;
  _colorPickMode = false;
  _zoomLevel = 1;
  _coloredTiles = new Map();
  _coloredOccupiedTiles = new Map();
  _coloredTilesLarge = new Map();
  _coloredOccupiedTilesLarge = new Map();
  _selectionStartPoint = new FlashPoint(-1e3, -1e3);
  _isRectSelect = false;
  get heigthColorMap() {
    return this._heigthColorMap;
  }
  set drawingHeight(e) {
    this._drawingHeight = Math.min(HeightMapEditor.LEVELS, Math.max(0, e));
  }
  get drawingHeight() {
    return this._drawingHeight;
  }
  set drawing(drawing) {
    this._drawing = drawing;
  }
  refreshFromCache() {
    this._bitmapElement = this._bcFloorPlanEditor.heightMapBitmapElement;
    this._lastDrawAddress = new FlashPoint(-1e3, -1e3);
    this.updateView();
  }
  get colorPickMode() {
    return this._colorPickMode;
  }
  set colorPickMode(colorPickMode) {
    this._colorPickMode = colorPickMode;
  }
  get zoomLevel() {
    return this._zoomLevel;
  }
  set zoomLevel(e) {
    let t = Math.trunc(e);
    if (!(t < 1 || t > 2)) {
      this._zoomLevel = t;
    }
  }
  editorWindowProcedure = __name((e, t) => {
    if (this._bitmapElement?.bitmap == null) return;
    let r = e;
    if (r == null) return;
    let a;
    if (this._colorPickMode) {
      if (e.type === WindowMouseEvent.CLICK) {
        a = this.getTileAddressFromMousePoint(r, t);
        this._drawingHeight = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(a.x, a.y);
        this._bcFloorPlanEditor.updateColorSliderTrack(this._drawingHeight);
      }
      return;
    }
    if (
      (e.type === WindowMouseEvent.UP ||
        e.type === WindowMouseEvent.UP_OUTSIDE ||
        e.type === WindowMouseEvent.DOWN ||
        (this._drawing && e.type === WindowMouseEvent.MOVE)) &&
      ((a = this.getTileAddressFromMousePoint(r, t)),
      (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE) &&
        ((this._drawing = false),
        this._isRectSelect &&
          ((this._isRectSelect = false), this._bcFloorPlanEditor.floorPlanCache.submitTemporaryCache())),
      e.type === WindowMouseEvent.DOWN &&
        ((this._drawing = true),
        (this._lastDrawAddress = new FlashPoint(-1e3, -1e3)),
        r.shiftKey &&
          ((this._isRectSelect = true),
          (this._selectionStartPoint = a),
          this._bcFloorPlanEditor.floorPlanCache.initTemporaryCache()),
        this.applyDraw(a.x, a.y),
        this.updateView(),
        (this._lastDrawAddress = a)),
      this._drawing && e.type === WindowMouseEvent.MOVE)
    ) {
      if (this._isRectSelect) {
        let s = Math.min(this._selectionStartPoint.x, a.x);
        let o = Math.max(this._selectionStartPoint.x, a.x);
        let d = Math.min(this._selectionStartPoint.y, a.y);
        let c = Math.max(this._selectionStartPoint.y, a.y);
        let f = this._bcFloorPlanEditor.floorPlanCache.attemptExpandColumns(o);
        let l = this._bcFloorPlanEditor.floorPlanCache.attemptExpandRows(c);
        if (!f && !l) return;
        for (; c >= d && !l;) {
          c -= 1;
          l = this._bcFloorPlanEditor.floorPlanCache.attemptExpandRows(c);
        }
        for (; o >= s && !f;) {
          o -= 1;
          f = this._bcFloorPlanEditor.floorPlanCache.attemptExpandColumns(o);
        }
        if (!f || !l) return;
        this._bcFloorPlanEditor.floorPlanCache.clearTemporaryCache();
        this._bcFloorPlanEditor.floorPlanCache.attemptExpandRows(c);
        this._bcFloorPlanEditor.floorPlanCache.attemptExpandColumns(o);
        for (let i = s; i <= o; i += 1) for (let j = d; j <= c; j += 1) this.applyDraw(i, j);
        this.updateView();
      } else {
        if (this._lastDrawAddress.x !== a.x || this._lastDrawAddress.y !== a.y) {
          this.applyDraw(a.x, a.y);
        }
        let s = this.interpolateBetweenLastPointAndDrawPoint(a);
        if (Math.abs(s.x) > 0 || Math.abs(s.y) > 0) {
          this.updateView();
        }
      }
      this._lastDrawAddress = a;
    }
  }, "editorWindowProcedure");
  interpolateBetweenLastPointAndDrawPoint(e) {
    if (this._lastDrawAddress.x === -1e3 && this._lastDrawAddress.y === -1e3) {
      this._lastDrawAddress.x = e.x;
      this._lastDrawAddress.y = e.y;
    }
    let t = e.x - this._lastDrawAddress.x;
    let r = e.y - this._lastDrawAddress.y;
    let a = GridLineInterpolation.interpolationPoints(this._lastDrawAddress.x, this._lastDrawAddress.y, e.x, e.y);
    for (let s of a)
      if (!((this._lastDrawAddress.x === s.x && this._lastDrawAddress.y === s.y) || (e.x === s.x && e.y === s.y))) {
        this.applyDraw(s.x, s.y);
      }
    return { x: t, y: r };
  }
  getMousePositionRelativeToBitmap(windowMouseEvent, windowModel) {
    let flashPoint = new FlashPoint(windowMouseEvent.localX, windowMouseEvent.localY);
    windowModel.convertPointFromLocalToGlobalSpace(flashPoint);
    this._bcFloorPlanEditor.heightMapBitmapElement.convertPointFromGlobalToLocalSpace(flashPoint);
    return flashPoint;
  }
  getTileAddressFromMousePoint(windowMouseEvent, windowModel) {
    let mousePositionRelativeToBitmap = this.getMousePositionRelativeToBitmap(windowMouseEvent, windowModel);
    return this.transformFromScreenSpace(mousePositionRelativeToBitmap.x, mousePositionRelativeToBitmap.y);
  }
  applyDraw(e, t) {
    let r;
    switch (this._bcFloorPlanEditor.drawMode) {
      case this._bcFloorPlanEditor.drawModes[0]:
        this._bcFloorPlanEditor.floorPlanCache.setHeightAt(e, t, this._drawingHeight);
        break;
      case this._bcFloorPlanEditor.drawModes[1]:
        this._bcFloorPlanEditor.floorPlanCache.setHeightAt(e, t, -1);
        break;
      case this._bcFloorPlanEditor.drawModes[2]:
        r = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(e, t);
        if (r >= 0) {
          this._bcFloorPlanEditor.floorPlanCache.setHeightAt(e, t, Math.min(HeightMapEditor.LEVELS - 1, r + 1));
        }
        break;
      case this._bcFloorPlanEditor.drawModes[3]:
        r = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(e, t);
        if (r >= 0) {
          this._bcFloorPlanEditor.floorPlanCache.setHeightAt(e, t, Math.max(0, r - 1));
        }
        break;
      case this._bcFloorPlanEditor.drawModes[4]:
        r = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(e, t);
        if (r >= 0) {
          this._bcFloorPlanEditor.floorPlanCache.entryPoint = new FlashPoint(e, t);
        }
        break;
    }
  }
  updateView() {
    let e = [];
    let t = Number.MAX_SAFE_INTEGER;
    let r = Number.MAX_SAFE_INTEGER;
    let a = Number.MIN_SAFE_INTEGER;
    let s = Number.MIN_SAFE_INTEGER;
    for (let i = 0; i < this._floorPlan.floorHeight; i += 1)
      for (let j = 0; j < this._floorPlan.floorWidth; j += 1) {
        let l = this.transformToScreenSpace(j, i);
        t = Math.min(t, l.x);
        r = Math.min(r, l.y);
        a = Math.max(a, l.x);
        s = Math.max(s, l.y);
        if (this._floorPlan.isEntryPoint(j, i)) e.push({ point: l, image: this.getEntryTile() });
        else {
          let b = Math.min(this._floorPlan.getHeightAt(j, i), HeightMapEditor.LEVELS - 1);
          if (b >= 0) {
            e.push({ point: l, image: this.getColoredTile(b, this._floorPlan.isTileReserved(j, i)) });
          }
        }
      }
    let bitmapData = new BitmapData(a - t + 18, s - r + 27, false, 0);
    let flashPoint = new FlashPoint(-t, -r);
    for (let c of e) bitmapData.copyPixels(c.image, c.image.rect, c.point.add(flashPoint));
    this._bcFloorPlanEditor.heightMapBitmapElement.bitmap = bitmapData;
  }
  getColoredTile(e, t) {
    let r = t
      ? this._zoomLevel === 1
        ? this._coloredOccupiedTiles
        : this._coloredOccupiedTilesLarge
      : this._zoomLevel === 1
        ? this._coloredTiles
        : this._coloredTilesLarge;
    let a = r.get(e);
    if (a != null) return a;
    let s = t ? this._occupiedHeigthColorMap[e] : this._heigthColorMap[e];
    let o = (this._zoomLevel === 1 ? this._tileImageBase : this._tileImageBaseLarge).clone();
    o.colorTransform(o.rect, new ColorTransform(s[0], s[1], s[2]));
    r.set(e, o);
    return o;
  }
  getEntryTile() {
    return this._zoomLevel === 1 ? this._tileImageEntry : this._tileImageEntryLarge;
  }
  transformFromScreenSpace(e, t) {
    let r = e / 16 / this._zoomLevel;
    let a = t / 8 / this._zoomLevel;
    let floorHeight = this._floorPlan.floorHeight;
    let o = a + (r - floorHeight / 2);
    let d = a - (r - floorHeight / 2);
    return new FlashPoint(Math.trunc(o), Math.trunc(d));
  }
  transformToScreenSpace(e, t) {
    return new FlashPoint(this._zoomLevel * 8 * (e - t), this._zoomLevel * 4 * (e + t));
  }
  static hslToRgb(e, t, r) {
    let a;
    let s;
    let o;
    if (t === 0) a = s = o = r;
    else {
      let d = __name((l, b, _) => {
        if (_ < 0) {
          _ += 1;
        }
        if (_ > 1) {
          _ -= 1;
        }
        return _ < 0.16666666666666666
          ? l + (b - l) * 6 * _
          : _ < 0.5
            ? b
            : _ < 0.6666666666666666
              ? l + (b - l) * (0.6666666666666666 - _) * 6
              : l;
      }, "hueToRgb");
      let c = r < 0.5 ? r * (1 + t) : r + t - r * t;
      let f = 2 * r - c;
      a = d(f, c, e + 1 / 3);
      s = d(f, c, e);
      o = d(f, c, e - 1 / 3);
    }
    return [a, s, o];
  }
};
