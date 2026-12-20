var NeighborhoodFloor = class NeighborhoodFloor {
  constructor(floorPlanCache, smallMode, onOccupationChanged) {
    this._floorPlanCache = floorPlanCache;
    this._smallMode = smallMode;
    this._onOccupationChanged = onOccupationChanged;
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
  setOccupied(floorX, floorY, occupied) {
    this._floorPlanCache[Math.trunc(floorX)][Math.trunc(floorY)] = occupied;
  }
  isOccupied(floorX, floorY) {
    return !!this._floorPlanCache[Math.trunc(floorX)][Math.trunc(floorY)];
  }
  occupationHasChanged() {
    this._onOccupationChanged?.();
  }
  set smallMode(smallMode) {
    this._smallMode = smallMode;
  }
  smallModeAllowed() {
    for (let i = -NeighborhoodFloor.RADIUS; i <= NeighborhoodFloor.RADIUS; i += 1)
      for (let j = -NeighborhoodFloor.RADIUS; j <= NeighborhoodFloor.RADIUS; j += 1)
        if (
          (i < -NeighborhoodFloor.SMALL_RADIUS ||
            i > NeighborhoodFloor.SMALL_RADIUS ||
            j < -NeighborhoodFloor.SMALL_RADIUS ||
            j > NeighborhoodFloor.SMALL_RADIUS) &&
          this.isOccupied(i + NeighborhoodFloor.RADIUS, j + NeighborhoodFloor.RADIUS)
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
      this._floorPlanCache = this._floorPlanCacheBuffer.map((column) => column.concat());
    }
  }
  submitTemporaryCache() {
    this._floorPlanCacheBuffer = null;
  }
};
