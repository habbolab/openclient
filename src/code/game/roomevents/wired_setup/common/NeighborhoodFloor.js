var NeighborhoodFloor = class NeighborhoodFloor {
  constructor(e, t, r) {
    this._floorPlanCache = e;
    this._smallMode = t;
    this._onOccupationChanged = r;
  }
  static {
    __name(this, "NeighborhoodFloor");
  }
  static RADIUS = 10;
  static SMALL_RADIUS = 5;
  static GRID_SIZE = NeighborhoodFloor.RADIUS * 2 + 1;
  _floorPlanCacheBuffer = null;
  get floorPlanCache() {
    return this._floorPlanCache;
  }
  setOccupied(e, t, r) {
    this._floorPlanCache[Math.trunc(e)][Math.trunc(t)] = r;
  }
  isOccupied(e, t) {
    return !!this._floorPlanCache[Math.trunc(e)][Math.trunc(t)];
  }
  occupationHasChanged() {
    this._onOccupationChanged?.();
  }
  set smallMode(e) {
    this._smallMode = e;
  }
  smallModeAllowed() {
    for (let e = -NeighborhoodFloor.RADIUS; e <= NeighborhoodFloor.RADIUS; e += 1)
      for (let t = -NeighborhoodFloor.RADIUS; t <= NeighborhoodFloor.RADIUS; t += 1)
        if (
          (e < -NeighborhoodFloor.SMALL_RADIUS ||
            e > NeighborhoodFloor.SMALL_RADIUS ||
            t < -NeighborhoodFloor.SMALL_RADIUS ||
            t > NeighborhoodFloor.SMALL_RADIUS) &&
          this.isOccupied(e + NeighborhoodFloor.RADIUS, t + NeighborhoodFloor.RADIUS)
        )
          return false;
    return true;
  }
  get visualizingRadius() {
    return this._smallMode ? NeighborhoodFloor.SMALL_RADIUS : NeighborhoodFloor.RADIUS;
  }
  get visualizingDimension() {
    return this.visualizingRadius * 2 + 1;
  }
  initTemporaryCache() {
    this._floorPlanCacheBuffer = this._floorPlanCache;
    this.clearTemporaryCache();
  }
  clearTemporaryCache() {
    if (this._floorPlanCacheBuffer != null) {
      this._floorPlanCache = this._floorPlanCacheBuffer.map((e) => e.concat());
    }
  }
  submitTemporaryCache() {
    this._floorPlanCacheBuffer = null;
  }
};
