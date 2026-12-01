var FloorDrawingPreset = class FloorDrawingPreset extends WiredUIPreset {
  static {
    __name(this, "FloorDrawingPreset");
  }
  static BORDER_ASSET_NAMES = [
    "fp_border_N_png",
    "fp_border_NE_png",
    "fp_border_E_png",
    "fp_border_SE_png",
    "fp_border_S_png",
    "fp_border_SW_png",
    "fp_border_W_png",
    "fp_border_NW_png",
  ];
  static TAKEN_TILE_RGB = [0, 0.4, 0.8];
  static UNTAKEN_TILE_RGB = [0.2, 0.2, 0.2];
  _bitmapViewPreset;
  _onRootTileChanged = null;
  _tileImageBase;
  _tileImageEntry;
  _tileTaken;
  _tileUntaken;
  _drawing = false;
  _lastDrawAddress = new FlashPoint(-1e3, -1e3);
  _selectionStartPoint = new FlashPoint(-1e3, -1e3);
  _isRectSelect = false;
  _drawMode = "add_tile";
  _rootTile = new FlashPoint(0, 0);
  _floor = null;
  FLOOR_EDITOR_BORDERS;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._onRootTileChanged = e;
    this._bitmapViewPreset = this._presetManager.createBitmapViewPreset();
    this._bitmapViewPreset.bitmapWindow.procedure = this.editorWindowProcedure;
    this._tileImageBase = this.getEditorBitmap("floor_editor_tile_base_png");
    this._tileImageEntry = this.getEditorBitmap("floor_editor_tile_entry_png");
    this.FLOOR_EDITOR_BORDERS = FloorDrawingPreset.BORDER_ASSET_NAMES.map((t) => this.getEditorBitmap(t));
    this._tileTaken = this._tileImageBase.clone();
    this._tileTaken.colorTransform(
      this._tileImageBase.rect,
      new ColorTransform(
        FloorDrawingPreset.TAKEN_TILE_RGB[0],
        FloorDrawingPreset.TAKEN_TILE_RGB[1],
        FloorDrawingPreset.TAKEN_TILE_RGB[2],
      ),
    );
    this._tileUntaken = this._tileImageBase.clone();
    this._tileUntaken.colorTransform(
      this._tileImageBase.rect,
      new ColorTransform(
        FloorDrawingPreset.UNTAKEN_TILE_RGB[0],
        FloorDrawingPreset.UNTAKEN_TILE_RGB[1],
        FloorDrawingPreset.UNTAKEN_TILE_RGB[2],
      ),
    );
  }
  setFloor(e) {
    this._floor = e;
    this.updateView();
  }
  setRootTile(e, t) {
    this._rootTile.x = Math.trunc(e);
    this._rootTile.y = Math.trunc(t);
    this.updateView();
  }
  setMode(e) {
    this._drawMode = e;
  }
  editorWindowProcedure = __name((e, t) => {
    if (
      this.bitmapWindow == null ||
      this._floor == null ||
      (e.type !== WindowMouseEvent.UP &&
        e.type !== WindowMouseEvent.UP_OUTSIDE &&
        e.type !== WindowMouseEvent.DOWN &&
        !(this._drawing && e.type === WindowMouseEvent.MOVE))
    )
      return;
    let r = e;
    let a = this.bitmapWindow.bitmap;
    if (a == null) return;
    let s = false;
    let o = Math.trunc(this.bitmapWindow.width / 2);
    let d = Math.trunc(this.bitmapWindow.height / 2 - a.height / 2);
    let c = FloorDrawingPreset.transformFromScreenSpace(r.localX - o, r.localY - d);
    if (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE) {
      this._drawing = false;
      if (this._isRectSelect) {
        this._isRectSelect = false;
        this._floor.submitTemporaryCache();
      }
    }
    if (e.type === WindowMouseEvent.DOWN) {
      this._drawing = true;
      this._lastDrawAddress = new FlashPoint(-1e3, -1e3);
      if (r.shiftKey) {
        this._isRectSelect = true;
        this._selectionStartPoint = c;
        this._floor.initTemporaryCache();
      }
      this.applyDraw(c.x, c.y);
      s = true;
      this.updateView();
      this._lastDrawAddress = c;
    }
    if (this._drawing && e.type === WindowMouseEvent.MOVE) {
      if (this._isRectSelect && this._drawMode !== "set_root_tile") {
        let f = Math.min(this._selectionStartPoint.x, c.x);
        let l = Math.max(this._selectionStartPoint.x, c.x);
        let b = Math.min(this._selectionStartPoint.y, c.y);
        let _ = Math.max(this._selectionStartPoint.y, c.y);
        this._floor.clearTemporaryCache();
        for (let u = f; u <= l; u += 1)
          for (let p = b; p <= _; p += 1) {
            this.applyDraw(u, p);
            s = true;
          }
        this.updateView();
      } else if (this._lastDrawAddress.x !== c.x || this._lastDrawAddress.y !== c.y) {
        this.applyDraw(c.x, c.y);
        s = true;
        let f = this.interpolateBetweenLastPointAndDrawPoint(c);
        if (Math.abs(f.x) > 0 || Math.abs(f.y) > 0) {
          this.updateView();
        }
      }
      this._lastDrawAddress = c;
    }
    if (s) {
      this._floor.occupationHasChanged();
    }
  }, "editorWindowProcedure");
  static transformFromScreenSpace(e, t) {
    let r = Math.trunc(e);
    let a = Math.trunc(t);
    let s = r / 16;
    let o = a / 8;
    let d = Math.trunc(o + s - 1);
    let c = Math.trunc(o - s - 1);
    return new FlashPoint(d, c);
  }
  interpolateBetweenLastPointAndDrawPoint(e) {
    if (this._lastDrawAddress.x === -1e3 && this._lastDrawAddress.y === -1e3) {
      this._lastDrawAddress.x = e.x;
      this._lastDrawAddress.y = e.y;
    }
    let t = e.x - this._lastDrawAddress.x;
    let r = e.y - this._lastDrawAddress.y;
    for (let a of GridLineInterpolation.interpolationPoints(this._lastDrawAddress.x, this._lastDrawAddress.y, e.x, e.y))
      if (!((this._lastDrawAddress.x === a.x && this._lastDrawAddress.y === a.y) || (e.x === a.x && e.y === a.y))) {
        this.applyDraw(a.x, a.y);
      }
    return { x: t, y: r };
  }
  applyDraw(e, t) {
    let r = Math.trunc(e);
    let a = Math.trunc(t);
    if (!this.allowDraw(r, a)) return false;
    let s = this._floor;
    let o = NeighborhoodFloor.RADIUS - s.visualizingRadius;
    switch (this._drawMode) {
      case "add_tile":
        s.setOccupied(r + o, a + o, true);
        break;
      case "remove_tile":
        s.setOccupied(r + o, a + o, false);
        break;
      case "set_root_tile":
        this.setRootTileInternal(r - s.visualizingRadius, a - s.visualizingRadius);
        this._onRootTileChanged?.(this._rootTile.x, this._rootTile.y);
        break;
    }
    return true;
  }
  setRootTileInternal(e, t) {
    this._rootTile.x = Math.trunc(e);
    this._rootTile.y = Math.trunc(t);
  }
  allowDraw(e, t) {
    let r = this._floor;
    let a = Math.trunc(e);
    let s = Math.trunc(t);
    return a >= 0 && s >= 0 && a < r.visualizingDimension && s < r.visualizingDimension;
  }
  updateView() {
    if (this.bitmapWindow == null || this._floor == null) return;
    let e = this._floor;
    let t = [];
    let r = NeighborhoodFloor.RADIUS - e.visualizingRadius;
    for (let l = 0; l < e.visualizingDimension; l += 1)
      for (let b = 0; b < e.visualizingDimension; b += 1)
        t.push({
          point: FloorDrawingPreset.transformToScreenSpace(b, l),
          image: e.isOccupied(b + r, l + r) ? this._tileTaken : this._tileUntaken,
        });
    if (
      this._rootTile.x >= -e.visualizingRadius &&
      this._rootTile.x <= e.visualizingRadius &&
      this._rootTile.y >= -e.visualizingRadius &&
      this._rootTile.y <= e.visualizingRadius
    ) {
      t.push({
        point: FloorDrawingPreset.transformToScreenSpace(
          this._rootTile.x + e.visualizingRadius,
          this._rootTile.y + e.visualizingRadius,
        ),
        image: this._tileImageEntry,
      });
    }
    for (let l = 0; l < e.visualizingDimension; l += 1) {
      t.push({ point: FloorDrawingPreset.transformToScreenSpace(l, -1), image: this.FLOOR_EDITOR_BORDERS[0] });
      t.push({
        point: FloorDrawingPreset.transformToScreenSpace(l, e.visualizingDimension),
        image: this.FLOOR_EDITOR_BORDERS[4],
      });
    }
    for (let l = 0; l < e.visualizingDimension; l += 1) {
      t.push({ point: FloorDrawingPreset.transformToScreenSpace(-1, l), image: this.FLOOR_EDITOR_BORDERS[6] });
      t.push({
        point: FloorDrawingPreset.transformToScreenSpace(e.visualizingDimension, l),
        image: this.FLOOR_EDITOR_BORDERS[2],
      });
    }
    t.push({ point: FloorDrawingPreset.transformToScreenSpace(-1, -1), image: this.FLOOR_EDITOR_BORDERS[7] });
    t.push({
      point: FloorDrawingPreset.transformToScreenSpace(e.visualizingDimension, -1),
      image: this.FLOOR_EDITOR_BORDERS[1],
    });
    t.push({
      point: FloorDrawingPreset.transformToScreenSpace(e.visualizingDimension, e.visualizingDimension),
      image: this.FLOOR_EDITOR_BORDERS[3],
    });
    t.push({
      point: FloorDrawingPreset.transformToScreenSpace(-1, e.visualizingDimension),
      image: this.FLOOR_EDITOR_BORDERS[5],
    });
    let a = Number.MAX_SAFE_INTEGER;
    let s = Number.MAX_SAFE_INTEGER;
    let o = Number.MIN_SAFE_INTEGER;
    let d = Number.MIN_SAFE_INTEGER;
    for (let l of t) {
      a = Math.min(a, l.point.x);
      s = Math.min(s, l.point.y);
      o = Math.max(o, l.point.x + l.image.rect.width);
      d = Math.max(d, l.point.y + l.image.rect.height);
    }
    let c = new BitmapData(o - a, d - s, false, this._presetWiredStyle.advancedBackgroundColor);
    let f = new FlashPoint(-a, -s);
    for (let l of t) c.copyPixels(l.image, l.image.rect, l.point.add(f));
    this.bitmapWindow.bitmap = c;
    this._bitmapViewPreset.setBitmapSize(c.width, c.height);
    this.resize();
  }
  static transformToScreenSpace(e, t) {
    return new FlashPoint(8 * (e - t + 1), 4 * (e + t + 1));
  }
  getEditorBitmap(e) {
    let r = this._roomEvents.assets.getAssetByName(e)?.content;
    if (r == null) throw new Error(`Missing floor editor bitmap asset: ${e}`);
    return r.clone();
  }
  get bitmapWindow() {
    return this._bitmapViewPreset != null ? this._bitmapViewPreset.bitmapWindow : null;
  }
  get window() {
    return this._bitmapViewPreset.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._bitmapViewPreset.resizeToWidth(e);
  }
  hasStaticWidth() {
    return this._bitmapViewPreset.hasStaticWidth();
  }
  get staticWidth() {
    return this._bitmapViewPreset.staticWidth;
  }
  get childPresets() {
    return [this._bitmapViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._bitmapViewPreset = null;
      this._onRootTileChanged = null;
      this._floor = null;
      this._tileImageBase = null;
      this._tileImageEntry = null;
      this._tileTaken = null;
      this._tileUntaken = null;
      this.FLOOR_EDITOR_BORDERS = null;
    }
  }
};
