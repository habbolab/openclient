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
    for (let r of parser.occupiedTiles)
      if (this._reservedTiles?.[r.y]?.[r.x] != null) {
        this._reservedTiles[r.y][r.x] = true;
      }
  }
  setHeightAt(e, t, r) {
    if (e < 0 || t < 0 || !this.allowDrawAt(e, t)) return false;
    for (; e >= this._floorWidth;) if (!this.addColumn()) return false;
    for (; t >= this._floorHeight;) if (!this.addRow()) return false;
    return this.isTileReserved(e, t)
      ? false
      : ((this._floorPlanCache[t] = this.setCharAt(this._floorPlanCache[t] ?? "", r < 0 ? "x" : r.toString(33), e)),
        true);
  }
  getHeightAt(e, t) {
    if (e < 0 || e >= this._floorWidth || t < 0 || t >= this._floorHeight) return -1;
    let r = (this._floorPlanCache[t] ?? "").charAt(e);
    if (r === "x") return -1;
    let a = Number.parseInt(r, 33);
    return Number.isNaN(a) ? 0 : a;
  }
  get floorWidth() {
    return this._floorWidth;
  }
  get floorHeight() {
    return this._floorHeight;
  }
  getData() {
    return this._floorPlanCache.map((e) => `${e}\r`).join("");
  }
  isTileReserved(e, t) {
    return this._reservedTiles == null ||
      this._reservedTiles.length < t + 1 ||
      (this._reservedTiles[t]?.length ?? 0) < e + 1
      ? false
      : this._reservedTiles[t][e] === true;
  }
  isEntryPoint(e, t) {
    return this._entryPoint?.x === e && this._entryPoint?.y === t;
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
  attemptExpandColumns(e) {
    for (; e >= this.floorWidth;) if (!this.addColumn(true)) return false;
    return true;
  }
  attemptExpandRows(e) {
    for (; e >= this.floorHeight;) if (!this.addRow(true)) return false;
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
      let t = [];
      for (let j = 0; j < this.floorWidth; j += 1) t.push(false);
      this._reservedTiles.push(t);
    }
  }
  updateFloorPlanCache(e = "") {
    let t = e.split("\r");
    this._floorPlanCache = [];
    for (let r of t)
      if (r.length > 0) {
        this._floorPlanCache.push(r);
      }
    this.checkDimensions();
  }
  checkDimensions() {
    this._floorWidth = -1;
    this._floorHeight = -1;
    if (this._floorPlanCache.length === 0) return false;
    let length = this._floorPlanCache[0]?.length ?? 0;
    let t = 0;
    for (let r of this._floorPlanCache) {
      if (r.length === 0) break;
      t += 1;
    }
    this._floorWidth = length;
    this._floorHeight = t;
    return true;
  }
  allowDrawAt(e, t) {
    return this._floorPlanCache == null || !this.checkSizeLimits(t + 1, e + 1)
      ? false
      : e === 0 || t === 0
        ? this.isDoorTileAllowedAt(e, t)
        : true;
  }
  isDoorTileAllowedAt(e, t) {
    return this.isFirstColumnZeroOrHasDoorAt(e, t) && this.isFirstRowZeroOrHasDoorAt(e, t);
  }
  isFirstColumnZeroOrHasDoorAt(e, t) {
    for (let i = 0; i < this._floorHeight; i += 1)
      if (i !== t && (this._floorPlanCache[i] ?? "").substring(0, 1) !== "x") return false;
    return true;
  }
  isFirstRowZeroOrHasDoorAt(e, t) {
    for (let i = 0; i < this._floorWidth; i += 1)
      if (i !== e && (this._floorPlanCache[0] ?? "").substring(i, i + 1) !== "x") return false;
    return true;
  }
  setCharAt(e, t, r) {
    return e.substring(0, r) + t + e.substring(r + 1);
  }
  addColumn(e = false) {
    if (!this.checkSizeLimits(this._floorWidth + 1, this._floorHeight)) {
      if (!this._showedPopup && !e) {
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
  addRow(e = false) {
    if (!this.checkSizeLimits(this._floorWidth, this._floorHeight + 1)) {
      if (!this._showedPopup && !e) {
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
    let t = "";
    for (let i = 0; i < this._floorWidth; i += 1) t += "x";
    this._floorPlanCache.push(t);
    let r = [];
    for (let i = 0; i < this._floorWidth; i += 1) r.push(false);
    this._reservedTiles.push(r);
    this._floorHeight += 1;
    return true;
  }
  checkSizeLimits(e, t) {
    return !(
      (!this._bcFloorPlanEditor.largeFloorPlansAllowed && (e - 1) * (t - 1) > FloorPlanCache.MAX_AREA) ||
      e > FloorPlanCache.MAX_SIDE_LENGTH ||
      t > FloorPlanCache.MAX_SIDE_LENGTH
    );
  }
};
