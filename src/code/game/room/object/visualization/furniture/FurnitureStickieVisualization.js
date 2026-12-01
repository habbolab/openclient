var FurnitureStickieVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureStickieVisualization");
  }
  _stickieVisualizationData = null;
  initialize(e) {
    this._stickieVisualizationData = e instanceof FurnitureVisualizationData ? e : null;
    return super.initialize(e);
  }
  getSpriteColor(e, t, r) {
    return this._stickieVisualizationData == null
      ? ColorData.DEFAULT_COLOR
      : this._stickieVisualizationData.getColor(e, t, r);
  }
};
