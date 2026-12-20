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
      let hue = 0.6 - (i / HeightMapEditor.LEVELS) * 0.85;
      if (hue < 0) {
        hue = 1 + hue;
      }
      this._heigthColorMap.push(HeightMapEditor.hslToRgb(hue, 1, 0.5));
      this._occupiedHeigthColorMap.push(HeightMapEditor.hslToRgb(hue, 0.33, 0.4));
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
  set drawingHeight(drawingHeight) {
    this._drawingHeight = Math.min(HeightMapEditor.LEVELS, Math.max(0, drawingHeight));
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
  set zoomLevel(zoomLevel) {
    let level = Math.trunc(zoomLevel);
    if (!(level < 1 || level > 2)) {
      this._zoomLevel = level;
    }
  }
  editorWindowProcedure = __name((windowEvent, windowModel) => {
    if (this._bitmapElement?.bitmap == null) return;
    let windowMouseEvent = windowEvent;
    if (windowMouseEvent == null) return;
    let tileAddress;
    if (this._colorPickMode) {
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        tileAddress = this.getTileAddressFromMousePoint(windowMouseEvent, windowModel);
        this._drawingHeight = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(tileAddress.x, tileAddress.y);
        this._bcFloorPlanEditor.updateColorSliderTrack(this._drawingHeight);
      }
      return;
    }
    if (
      (windowEvent.type === WindowMouseEvent.UP ||
        windowEvent.type === WindowMouseEvent.UP_OUTSIDE ||
        windowEvent.type === WindowMouseEvent.DOWN ||
        (this._drawing && windowEvent.type === WindowMouseEvent.MOVE)) &&
      ((tileAddress = this.getTileAddressFromMousePoint(windowMouseEvent, windowModel)),
      (windowEvent.type === WindowMouseEvent.UP || windowEvent.type === WindowMouseEvent.UP_OUTSIDE) &&
        ((this._drawing = false),
        this._isRectSelect &&
          ((this._isRectSelect = false), this._bcFloorPlanEditor.floorPlanCache.submitTemporaryCache())),
      windowEvent.type === WindowMouseEvent.DOWN &&
        ((this._drawing = true),
        (this._lastDrawAddress = new FlashPoint(-1e3, -1e3)),
        windowMouseEvent.shiftKey &&
          ((this._isRectSelect = true),
          (this._selectionStartPoint = tileAddress),
          this._bcFloorPlanEditor.floorPlanCache.initTemporaryCache()),
        this.applyDraw(tileAddress.x, tileAddress.y),
        this.updateView(),
        (this._lastDrawAddress = tileAddress)),
      this._drawing && windowEvent.type === WindowMouseEvent.MOVE)
    ) {
      if (this._isRectSelect) {
        let minX = Math.min(this._selectionStartPoint.x, tileAddress.x);
        let maxX = Math.max(this._selectionStartPoint.x, tileAddress.x);
        let minY = Math.min(this._selectionStartPoint.y, tileAddress.y);
        let maxY = Math.max(this._selectionStartPoint.y, tileAddress.y);
        let columnsExpanded = this._bcFloorPlanEditor.floorPlanCache.attemptExpandColumns(maxX);
        let rowsExpanded = this._bcFloorPlanEditor.floorPlanCache.attemptExpandRows(maxY);
        if (!columnsExpanded && !rowsExpanded) return;
        for (; maxY >= minY && !rowsExpanded;) {
          maxY -= 1;
          rowsExpanded = this._bcFloorPlanEditor.floorPlanCache.attemptExpandRows(maxY);
        }
        for (; maxX >= minX && !columnsExpanded;) {
          maxX -= 1;
          columnsExpanded = this._bcFloorPlanEditor.floorPlanCache.attemptExpandColumns(maxX);
        }
        if (!columnsExpanded || !rowsExpanded) return;
        this._bcFloorPlanEditor.floorPlanCache.clearTemporaryCache();
        this._bcFloorPlanEditor.floorPlanCache.attemptExpandRows(maxY);
        this._bcFloorPlanEditor.floorPlanCache.attemptExpandColumns(maxX);
        for (let i = minX; i <= maxX; i += 1) for (let j = minY; j <= maxY; j += 1) this.applyDraw(i, j);
        this.updateView();
      } else {
        if (this._lastDrawAddress.x !== tileAddress.x || this._lastDrawAddress.y !== tileAddress.y) {
          this.applyDraw(tileAddress.x, tileAddress.y);
        }
        let interpolatedPoint = this.interpolateBetweenLastPointAndDrawPoint(tileAddress);
        if (Math.abs(interpolatedPoint.x) > 0 || Math.abs(interpolatedPoint.y) > 0) {
          this.updateView();
        }
      }
      this._lastDrawAddress = tileAddress;
    }
  }, "editorWindowProcedure");
  interpolateBetweenLastPointAndDrawPoint(drawPoint) {
    if (this._lastDrawAddress.x === -1e3 && this._lastDrawAddress.y === -1e3) {
      this._lastDrawAddress.x = drawPoint.x;
      this._lastDrawAddress.y = drawPoint.y;
    }
    let deltaX = drawPoint.x - this._lastDrawAddress.x;
    let deltaY = drawPoint.y - this._lastDrawAddress.y;
    let points = GridLineInterpolation.interpolationPoints(
      this._lastDrawAddress.x,
      this._lastDrawAddress.y,
      drawPoint.x,
      drawPoint.y,
    );
    for (let point of points)
      if (!(
        (this._lastDrawAddress.x === point.x && this._lastDrawAddress.y === point.y) ||
        (drawPoint.x === point.x && drawPoint.y === point.y)
      )) {
        this.applyDraw(point.x, point.y);
      }
    return { x: deltaX, y: deltaY };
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
  applyDraw(x, y) {
    let height;
    switch (this._bcFloorPlanEditor.drawMode) {
      case this._bcFloorPlanEditor.drawModes[0]:
        this._bcFloorPlanEditor.floorPlanCache.setHeightAt(x, y, this._drawingHeight);
        break;
      case this._bcFloorPlanEditor.drawModes[1]:
        this._bcFloorPlanEditor.floorPlanCache.setHeightAt(x, y, -1);
        break;
      case this._bcFloorPlanEditor.drawModes[2]:
        height = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(x, y);
        if (height >= 0) {
          this._bcFloorPlanEditor.floorPlanCache.setHeightAt(x, y, Math.min(HeightMapEditor.LEVELS - 1, height + 1));
        }
        break;
      case this._bcFloorPlanEditor.drawModes[3]:
        height = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(x, y);
        if (height >= 0) {
          this._bcFloorPlanEditor.floorPlanCache.setHeightAt(x, y, Math.max(0, height - 1));
        }
        break;
      case this._bcFloorPlanEditor.drawModes[4]:
        height = this._bcFloorPlanEditor.floorPlanCache.getHeightAt(x, y);
        if (height >= 0) {
          this._bcFloorPlanEditor.floorPlanCache.entryPoint = new FlashPoint(x, y);
        }
        break;
    }
  }
  updateView() {
    let tiles = [];
    let minX = Number.MAX_SAFE_INTEGER;
    let minY = Number.MAX_SAFE_INTEGER;
    let maxX = Number.MIN_SAFE_INTEGER;
    let maxY = Number.MIN_SAFE_INTEGER;
    for (let i = 0; i < this._floorPlan.floorHeight; i += 1)
      for (let j = 0; j < this._floorPlan.floorWidth; j += 1) {
        let screenPoint = this.transformToScreenSpace(j, i);
        minX = Math.min(minX, screenPoint.x);
        minY = Math.min(minY, screenPoint.y);
        maxX = Math.max(maxX, screenPoint.x);
        maxY = Math.max(maxY, screenPoint.y);
        if (this._floorPlan.isEntryPoint(j, i)) tiles.push({ point: screenPoint, image: this.getEntryTile() });
        else {
          let height = Math.min(this._floorPlan.getHeightAt(j, i), HeightMapEditor.LEVELS - 1);
          if (height >= 0) {
            tiles.push({
              point: screenPoint,
              image: this.getColoredTile(height, this._floorPlan.isTileReserved(j, i)),
            });
          }
        }
      }
    let bitmapData = new BitmapData(maxX - minX + 18, maxY - minY + 27, false, 0);
    let flashPoint = new FlashPoint(-minX, -minY);
    for (let tile of tiles) bitmapData.copyPixels(tile.image, tile.image.rect, tile.point.add(flashPoint));
    this._bcFloorPlanEditor.heightMapBitmapElement.bitmap = bitmapData;
  }
  getColoredTile(height, occupied) {
    let cache = occupied
      ? this._zoomLevel === 1
        ? this._coloredOccupiedTiles
        : this._coloredOccupiedTilesLarge
      : this._zoomLevel === 1
        ? this._coloredTiles
        : this._coloredTilesLarge;
    let cachedTile = cache.get(height);
    if (cachedTile != null) return cachedTile;
    let colors = occupied ? this._occupiedHeigthColorMap[height] : this._heigthColorMap[height];
    let tile = (this._zoomLevel === 1 ? this._tileImageBase : this._tileImageBaseLarge).clone();
    tile.colorTransform(tile.rect, new ColorTransform(colors[0], colors[1], colors[2]));
    cache.set(height, tile);
    return tile;
  }
  getEntryTile() {
    return this._zoomLevel === 1 ? this._tileImageEntry : this._tileImageEntryLarge;
  }
  transformFromScreenSpace(screenX, screenY) {
    let scaledX = screenX / 16 / this._zoomLevel;
    let scaledY = screenY / 8 / this._zoomLevel;
    let floorHeight = this._floorPlan.floorHeight;
    let tileX = scaledY + (scaledX - floorHeight / 2);
    let tileY = scaledY - (scaledX - floorHeight / 2);
    return new FlashPoint(Math.trunc(tileX), Math.trunc(tileY));
  }
  transformToScreenSpace(tileX, tileY) {
    return new FlashPoint(this._zoomLevel * 8 * (tileX - tileY), this._zoomLevel * 4 * (tileX + tileY));
  }
  static hslToRgb(hue, saturation, lightness) {
    let red;
    let green;
    let blue;
    if (saturation === 0) red = green = blue = lightness;
    else {
      let hueToRgb = __name((low, high, channelHue) => {
        if (channelHue < 0) {
          channelHue += 1;
        }
        if (channelHue > 1) {
          channelHue -= 1;
        }
        return channelHue < 0.16666666666666666
          ? low + (high - low) * 6 * channelHue
          : channelHue < 0.5
            ? high
            : channelHue < 0.6666666666666666
              ? low + (high - low) * (0.6666666666666666 - channelHue) * 6
              : low;
      }, "hueToRgb");
      let upperBound = lightness < 0.5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
      let lowerBound = 2 * lightness - upperBound;
      red = hueToRgb(lowerBound, upperBound, hue + 1 / 3);
      green = hueToRgb(lowerBound, upperBound, hue);
      blue = hueToRgb(lowerBound, upperBound, hue - 1 / 3);
    }
    return [red, green, blue];
  }
};
