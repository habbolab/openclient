var FloorPlanCache = class FloorPlanCache {
  constructor(bcFloorPlanEditor) {
    this._bcFloorPlanEditor = bcFloorPlanEditor;
  }
  static {
    __name(this, "FloorPlanCache");
  }
  static MAX_AREA = 3025;
  static MAX_SIDE_LENGTH = 64;
  _floorWidth = 0;
  _floorHeight = 0;
  _floorPlanCache = [];
  _floorPlanCacheBuffer = null;
  _reservedTiles = null;
  _entryPoint = null;
  _entryPointDir = 0;
  _showedPopup = false;
  onFloorHeightMap(floorHeightMapMessageEvent) {
    this.updateFloorPlanCache(floorHeightMapMessageEvent.getParser().text);
    this._showedPopup = false;
  }
  onOccupiedTiles(roomOccupiedTilesMessageEvent) {
    let parser = roomOccupiedTilesMessageEvent.getParser();
    this.resetReservedTiles();
    for (let occupiedTile of parser.occupiedTiles)
      if (this._reservedTiles?.[occupiedTile.y]?.[occupiedTile.x] != null) {
        this._reservedTiles[occupiedTile.y][occupiedTile.x] = true;
      }
  }
  setHeightAt(x, y, height) {
    if (x < 0 || y < 0 || !this.allowDrawAt(x, y)) return false;
    for (; x >= this._floorWidth;) if (!this.addColumn()) return false;
    for (; y >= this._floorHeight;) if (!this.addRow()) return false;
    return this.isTileReserved(x, y)
      ? false
      : ((this._floorPlanCache[y] = this.setCharAt(
          this._floorPlanCache[y] ?? "",
          height < 0 ? "x" : height.toString(33),
          x,
        )),
        true);
  }
  getHeightAt(x, y) {
    if (x < 0 || x >= this._floorWidth || y < 0 || y >= this._floorHeight) return -1;
    let heightChar = (this._floorPlanCache[y] ?? "").charAt(x);
    if (heightChar === "x") return -1;
    let height = Number.parseInt(heightChar, 33);
    return Number.isNaN(height) ? 0 : height;
  }
  get floorWidth() {
    return this._floorWidth;
  }
  get floorHeight() {
    return this._floorHeight;
  }
  getData() {
    return this._floorPlanCache.map((row) => `${row}\r`).join("");
  }
  isTileReserved(x, y) {
    return this._reservedTiles == null ||
      this._reservedTiles.length < y + 1 ||
      (this._reservedTiles[y]?.length ?? 0) < x + 1
      ? false
      : this._reservedTiles[y][x] === true;
  }
  isEntryPoint(x, y) {
    return this._entryPoint?.x === x && this._entryPoint?.y === y;
  }
  get entryPoint() {
    return this._entryPoint;
  }
  set entryPoint(entryPoint) {
    this._entryPoint = entryPoint;
  }
  get entryPointDir() {
    return this._entryPointDir;
  }
  set entryPointDir(entryPointDir) {
    if (entryPointDir < 0) {
      entryPointDir = 7;
    }
    if (entryPointDir > 7) {
      entryPointDir = 0;
    }
    this._entryPointDir = entryPointDir;
  }
  attemptExpandColumns(columnIndex) {
    for (; columnIndex >= this.floorWidth;) if (!this.addColumn(true)) return false;
    return true;
  }
  attemptExpandRows(rowIndex) {
    for (; rowIndex >= this.floorHeight;) if (!this.addRow(true)) return false;
    return true;
  }
  initTemporaryCache() {
    this._floorPlanCacheBuffer = this._floorPlanCache;
    this.clearTemporaryCache();
  }
  clearTemporaryCache() {
    if (this._floorPlanCacheBuffer != null) {
      this._floorPlanCache = [];
      for (let i = 0; i < this._floorPlanCacheBuffer.length; i += 1)
        this._floorPlanCache.push(this._floorPlanCacheBuffer[i]);
      this.checkDimensions();
    }
  }
  submitTemporaryCache() {
    this._floorPlanCacheBuffer = null;
  }
  resetReservedTiles() {
    this._reservedTiles = [];
    for (let i = 0; i < this.floorHeight; i += 1) {
      let reservedRow = [];
      for (let j = 0; j < this.floorWidth; j += 1) reservedRow.push(false);
      this._reservedTiles.push(reservedRow);
    }
  }
  updateFloorPlanCache(floorPlanData = "") {
    let rows = floorPlanData.split("\r");
    this._floorPlanCache = [];
    for (let row of rows)
      if (row.length > 0) {
        this._floorPlanCache.push(row);
      }
    this.checkDimensions();
  }
  checkDimensions() {
    this._floorWidth = -1;
    this._floorHeight = -1;
    if (this._floorPlanCache.length === 0) return false;
    let length = this._floorPlanCache[0]?.length ?? 0;
    let rowCount = 0;
    for (let row of this._floorPlanCache) {
      if (row.length === 0) break;
      rowCount += 1;
    }
    this._floorWidth = length;
    this._floorHeight = rowCount;
    return true;
  }
  allowDrawAt(x, y) {
    return this._floorPlanCache == null || !this.checkSizeLimits(y + 1, x + 1)
      ? false
      : x === 0 || y === 0
        ? this.isDoorTileAllowedAt(x, y)
        : true;
  }
  isDoorTileAllowedAt(x, y) {
    return this.isFirstColumnZeroOrHasDoorAt(x, y) && this.isFirstRowZeroOrHasDoorAt(x, y);
  }
  isFirstColumnZeroOrHasDoorAt(x, y) {
    for (let i = 0; i < this._floorHeight; i += 1)
      if (i !== y && (this._floorPlanCache[i] ?? "").substring(0, 1) !== "x") return false;
    return true;
  }
  isFirstRowZeroOrHasDoorAt(x, y) {
    for (let i = 0; i < this._floorWidth; i += 1)
      if (i !== x && (this._floorPlanCache[0] ?? "").substring(i, i + 1) !== "x") return false;
    return true;
  }
  setCharAt(text, char, index) {
    return text.substring(0, index) + char + text.substring(index + 1);
  }
  addColumn(suppressPopup = false) {
    if (!this.checkSizeLimits(this._floorWidth + 1, this._floorHeight)) {
      if (!this._showedPopup && !suppressPopup) {
        this._bcFloorPlanEditor.windowManager.simpleAlert(
          "${floor.plan.editor.alert}",
          null,
          "${floor.plan.editor.size.limit.exceeded}",
        );
        this._bcFloorPlanEditor.heightMapEditor.drawing = false;
        this._showedPopup = true;
      }
      return false;
    }
    for (let i = 0; i < this._floorHeight; i += 1)
      if ((this._floorPlanCache[i] ?? "").length > 0) {
        this._floorPlanCache[i] = `${this._floorPlanCache[i]}x`;
        this._reservedTiles[i].push(false);
      }
    this._floorWidth += 1;
    return true;
  }
  addRow(suppressPopup = false) {
    if (!this.checkSizeLimits(this._floorWidth, this._floorHeight + 1)) {
      if (!this._showedPopup && !suppressPopup) {
        this._bcFloorPlanEditor.windowManager.simpleAlert(
          "${floor.plan.editor.alert}",
          null,
          "${floor.plan.editor.size.limit.exceeded}",
        );
        this._bcFloorPlanEditor.heightMapEditor.drawing = false;
        this._showedPopup = true;
      }
      return false;
    }
    let emptyRow = "";
    for (let i = 0; i < this._floorWidth; i += 1) emptyRow += "x";
    this._floorPlanCache.push(emptyRow);
    let reservedRow = [];
    for (let i = 0; i < this._floorWidth; i += 1) reservedRow.push(false);
    this._reservedTiles.push(reservedRow);
    this._floorHeight += 1;
    return true;
  }
  checkSizeLimits(width, height) {
    return !(
      (!this._bcFloorPlanEditor.largeFloorPlansAllowed && (width - 1) * (height - 1) > FloorPlanCache.MAX_AREA) ||
      width > FloorPlanCache.MAX_SIDE_LENGTH ||
      height > FloorPlanCache.MAX_SIDE_LENGTH
    );
  }
};
