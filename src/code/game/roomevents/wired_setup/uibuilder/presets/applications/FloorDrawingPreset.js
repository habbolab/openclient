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
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(onRootTileChanged) {
    this._onRootTileChanged = onRootTileChanged;
    this._bitmapViewPreset = this._presetManager.createBitmapViewPreset();
    this._bitmapViewPreset.bitmapWindow.procedure = this.editorWindowProcedure;
    this._tileImageBase = this.getEditorBitmap("floor_editor_tile_base_png");
    this._tileImageEntry = this.getEditorBitmap("floor_editor_tile_entry_png");
    this.FLOOR_EDITOR_BORDERS = FloorDrawingPreset.BORDER_ASSET_NAMES.map((assetName) =>
      this.getEditorBitmap(assetName),
    );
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
  setFloor(floor) {
    this._floor = floor;
    this.updateView();
  }
  setRootTile(x, y) {
    this._rootTile.x = Math.trunc(x);
    this._rootTile.y = Math.trunc(y);
    this.updateView();
  }
  setMode(drawMode) {
    this._drawMode = drawMode;
  }
  editorWindowProcedure = __name((event, targetWindow) => {
    if (
      this.bitmapWindow == null ||
      this._floor == null ||
      (event.type !== WindowMouseEvent.UP &&
        event.type !== WindowMouseEvent.UP_OUTSIDE &&
        event.type !== WindowMouseEvent.DOWN &&
        !(this._drawing && event.type === WindowMouseEvent.MOVE))
    )
      return;
    let mouseEvent = event;
    let bitmap = this.bitmapWindow.bitmap;
    if (bitmap == null) return;
    let changed = false;
    let centerX = Math.trunc(this.bitmapWindow.width / 2);
    let offsetY = Math.trunc(this.bitmapWindow.height / 2 - bitmap.height / 2);
    let tile = FloorDrawingPreset.transformFromScreenSpace(mouseEvent.localX - centerX, mouseEvent.localY - offsetY);
    if (event.type === WindowMouseEvent.UP || event.type === WindowMouseEvent.UP_OUTSIDE) {
      this._drawing = false;
      if (this._isRectSelect) {
        this._isRectSelect = false;
        this._floor.submitTemporaryCache();
      }
    }
    if (event.type === WindowMouseEvent.DOWN) {
      this._drawing = true;
      this._lastDrawAddress = new FlashPoint(-1e3, -1e3);
      if (mouseEvent.shiftKey) {
        this._isRectSelect = true;
        this._selectionStartPoint = tile;
        this._floor.initTemporaryCache();
      }
      this.applyDraw(tile.x, tile.y);
      changed = true;
      this.updateView();
      this._lastDrawAddress = tile;
    }
    if (this._drawing && event.type === WindowMouseEvent.MOVE) {
      if (this._isRectSelect && this._drawMode !== "set_root_tile") {
        let minX = Math.min(this._selectionStartPoint.x, tile.x);
        let maxX = Math.max(this._selectionStartPoint.x, tile.x);
        let minY = Math.min(this._selectionStartPoint.y, tile.y);
        let maxY = Math.max(this._selectionStartPoint.y, tile.y);
        this._floor.clearTemporaryCache();
        for (let i = minX; i <= maxX; i += 1)
          for (let j = minY; j <= maxY; j += 1) {
            this.applyDraw(i, j);
            changed = true;
          }
        this.updateView();
      } else if (this._lastDrawAddress.x !== tile.x || this._lastDrawAddress.y !== tile.y) {
        this.applyDraw(tile.x, tile.y);
        changed = true;
        let interpolatedOffset = this.interpolateBetweenLastPointAndDrawPoint(tile);
        if (Math.abs(interpolatedOffset.x) > 0 || Math.abs(interpolatedOffset.y) > 0) {
          this.updateView();
        }
      }
      this._lastDrawAddress = tile;
    }
    if (changed) {
      this._floor.occupationHasChanged();
    }
  }, "editorWindowProcedure");
  static transformFromScreenSpace(screenX, screenY) {
    let x = Math.trunc(screenX);
    let y = Math.trunc(screenY);
    let xScaled = x / 16;
    let yScaled = y / 8;
    let tileX = Math.trunc(yScaled + xScaled - 1);
    let tileY = Math.trunc(yScaled - xScaled - 1);
    return new FlashPoint(tileX, tileY);
  }
  interpolateBetweenLastPointAndDrawPoint(drawPoint) {
    if (this._lastDrawAddress.x === -1e3 && this._lastDrawAddress.y === -1e3) {
      this._lastDrawAddress.x = drawPoint.x;
      this._lastDrawAddress.y = drawPoint.y;
    }
    let deltaX = drawPoint.x - this._lastDrawAddress.x;
    let deltaY = drawPoint.y - this._lastDrawAddress.y;
    for (let point of GridLineInterpolation.interpolationPoints(
      this._lastDrawAddress.x,
      this._lastDrawAddress.y,
      drawPoint.x,
      drawPoint.y,
    ))
      if (!(
        (this._lastDrawAddress.x === point.x && this._lastDrawAddress.y === point.y) ||
        (drawPoint.x === point.x && drawPoint.y === point.y)
      )) {
        this.applyDraw(point.x, point.y);
      }
    return { x: deltaX, y: deltaY };
  }
  applyDraw(x, y) {
    let tileX = Math.trunc(x);
    let tileY = Math.trunc(y);
    if (!this.allowDraw(tileX, tileY)) return false;
    let floor = this._floor;
    let offset = NeighborhoodFloor.RADIUS - floor.visualizingRadius;
    switch (this._drawMode) {
      case "add_tile":
        floor.setOccupied(tileX + offset, tileY + offset, true);
        break;
      case "remove_tile":
        floor.setOccupied(tileX + offset, tileY + offset, false);
        break;
      case "set_root_tile":
        this.setRootTileInternal(tileX - floor.visualizingRadius, tileY - floor.visualizingRadius);
        this._onRootTileChanged?.(this._rootTile.x, this._rootTile.y);
        break;
    }
    return true;
  }
  setRootTileInternal(x, y) {
    this._rootTile.x = Math.trunc(x);
    this._rootTile.y = Math.trunc(y);
  }
  allowDraw(x, y) {
    let floor = this._floor;
    let tileX = Math.trunc(x);
    let tileY = Math.trunc(y);
    return tileX >= 0 && tileY >= 0 && tileX < floor.visualizingDimension && tileY < floor.visualizingDimension;
  }
  updateView() {
    if (this.bitmapWindow == null || this._floor == null) return;
    let floor = this._floor;
    let entries = [];
    let offset = NeighborhoodFloor.RADIUS - floor.visualizingRadius;
    for (let i = 0; i < floor.visualizingDimension; i += 1)
      for (let j = 0; j < floor.visualizingDimension; j += 1)
        entries.push({
          point: FloorDrawingPreset.transformToScreenSpace(j, i),
          image: floor.isOccupied(j + offset, i + offset) ? this._tileTaken : this._tileUntaken,
        });
    if (
      this._rootTile.x >= -floor.visualizingRadius &&
      this._rootTile.x <= floor.visualizingRadius &&
      this._rootTile.y >= -floor.visualizingRadius &&
      this._rootTile.y <= floor.visualizingRadius
    ) {
      entries.push({
        point: FloorDrawingPreset.transformToScreenSpace(
          this._rootTile.x + floor.visualizingRadius,
          this._rootTile.y + floor.visualizingRadius,
        ),
        image: this._tileImageEntry,
      });
    }
    for (let i = 0; i < floor.visualizingDimension; i += 1) {
      entries.push({ point: FloorDrawingPreset.transformToScreenSpace(i, -1), image: this.FLOOR_EDITOR_BORDERS[0] });
      entries.push({
        point: FloorDrawingPreset.transformToScreenSpace(i, floor.visualizingDimension),
        image: this.FLOOR_EDITOR_BORDERS[4],
      });
    }
    for (let i = 0; i < floor.visualizingDimension; i += 1) {
      entries.push({ point: FloorDrawingPreset.transformToScreenSpace(-1, i), image: this.FLOOR_EDITOR_BORDERS[6] });
      entries.push({
        point: FloorDrawingPreset.transformToScreenSpace(floor.visualizingDimension, i),
        image: this.FLOOR_EDITOR_BORDERS[2],
      });
    }
    entries.push({ point: FloorDrawingPreset.transformToScreenSpace(-1, -1), image: this.FLOOR_EDITOR_BORDERS[7] });
    entries.push({
      point: FloorDrawingPreset.transformToScreenSpace(floor.visualizingDimension, -1),
      image: this.FLOOR_EDITOR_BORDERS[1],
    });
    entries.push({
      point: FloorDrawingPreset.transformToScreenSpace(floor.visualizingDimension, floor.visualizingDimension),
      image: this.FLOOR_EDITOR_BORDERS[3],
    });
    entries.push({
      point: FloorDrawingPreset.transformToScreenSpace(-1, floor.visualizingDimension),
      image: this.FLOOR_EDITOR_BORDERS[5],
    });
    let minX = Number.MAX_SAFE_INTEGER;
    let minY = Number.MAX_SAFE_INTEGER;
    let maxX = Number.MIN_SAFE_INTEGER;
    let maxY = Number.MIN_SAFE_INTEGER;
    for (let entry of entries) {
      minX = Math.min(minX, entry.point.x);
      minY = Math.min(minY, entry.point.y);
      maxX = Math.max(maxX, entry.point.x + entry.image.rect.width);
      maxY = Math.max(maxY, entry.point.y + entry.image.rect.height);
    }
    let bitmapData = new BitmapData(maxX - minX, maxY - minY, false, this._presetWiredStyle.advancedBackgroundColor);
    let flashPoint = new FlashPoint(-minX, -minY);
    for (let entry of entries) bitmapData.copyPixels(entry.image, entry.image.rect, entry.point.add(flashPoint));
    this.bitmapWindow.bitmap = bitmapData;
    this._bitmapViewPreset.setBitmapSize(bitmapData.width, bitmapData.height);
    this.resize();
  }
  static transformToScreenSpace(x, y) {
    return new FlashPoint(8 * (x - y + 1), 4 * (x + y + 1));
  }
  getEditorBitmap(assetName) {
    let content = this._roomEvents.assets.getAssetByName(assetName)?.content;
    if (content == null) throw new Error(`Missing floor editor bitmap asset: ${assetName}`);
    return content.clone();
  }
  get bitmapWindow() {
    return this._bitmapViewPreset != null ? this._bitmapViewPreset.bitmapWindow : null;
  }
  get window() {
    return this._bitmapViewPreset.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._bitmapViewPreset.resizeToWidth(width);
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
