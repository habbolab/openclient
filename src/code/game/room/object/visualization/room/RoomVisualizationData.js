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
  initialize(xml) {
    this.reset();
    if (xml == null) return false;
    this.initializeSection(xml, "wallData", this._wallRasterizer);
    this.initializeSection(xml, "floorData", this._floorRasterizer);
    this.initializeSection(xml, "wallAdData", this._wallAdRasterizr);
    this.initializeSection(xml, "landscapeData", this._landscapeRasterizer);
    let maskDataXml = xml.child("maskData");
    if (maskDataXml.length() > 0) {
      this._maskManager?.initialize(maskDataXml.toArray()[0]);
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
  initializeSection(xml, childName, rasterizer) {
    let section = xml.child(childName);
    if (section.length() > 0) {
      rasterizer?.initialize(section.toArray()[0]);
    }
  }
};
