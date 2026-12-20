var RoomVisualizationData = class {
  static {
    __name(this, "RoomVisualizationData");
  }
  _wallRasterizer = new WallRasterizer();
  _floorRasterizer = new FloorRasterizer();
  _wallAdRasterizr = new WallAdRasterizer();
  _landscapeRasterizer = new LandscapeRasterizer();
  _maskManager = new PlaneMaskManager();
  _initialized = false;
  get initialized() {
    return this._initialized;
  }
  get floorRasterizer() {
    return this._floorRasterizer;
  }
  get wallRasterizer() {
    return this._wallRasterizer;
  }
  get wallAdRasterizr() {
    return this._wallAdRasterizr;
  }
  get landscapeRasterizer() {
    return this._landscapeRasterizer;
  }
  get maskManager() {
    return this._maskManager;
  }
  dispose() {
    this._wallRasterizer?.dispose();
    this._wallRasterizer = null;
    this._floorRasterizer?.dispose();
    this._floorRasterizer = null;
    this._wallAdRasterizr?.dispose();
    this._wallAdRasterizr = null;
    this._landscapeRasterizer?.dispose();
    this._landscapeRasterizer = null;
    this._maskManager?.dispose();
    this._maskManager = null;
  }
  clearCache() {
    this._wallRasterizer?.clearCache();
    this._floorRasterizer?.clearCache();
    this._landscapeRasterizer?.clearCache();
  }
  initialize(e) {
    this.reset();
    if (e == null) return false;
    this.initializeSection(e, "wallData", this._wallRasterizer);
    this.initializeSection(e, "floorData", this._floorRasterizer);
    this.initializeSection(e, "wallAdData", this._wallAdRasterizr);
    this.initializeSection(e, "landscapeData", this._landscapeRasterizer);
    let t = e.child("maskData");
    if (t.length() > 0) {
      this._maskManager?.initialize(t.toArray()[0]);
    }
    return true;
  }
  initializeAssetCollection(graphicAssetCollection) {
    if (!(this._initialized || graphicAssetCollection == null)) {
      this._wallRasterizer?.initializeAssetCollection(graphicAssetCollection);
      this._floorRasterizer?.initializeAssetCollection(graphicAssetCollection);
      this._wallAdRasterizr?.initializeAssetCollection(graphicAssetCollection);
      this._landscapeRasterizer?.initializeAssetCollection(graphicAssetCollection);
      this._maskManager?.initializeAssetCollection(graphicAssetCollection);
      this._initialized = true;
    }
  }
  reset() {}
  initializeSection(e, t, r) {
    let a = e.child(t);
    if (a.length() > 0) {
      r?.initialize(a.toArray()[0]);
    }
  }
};
