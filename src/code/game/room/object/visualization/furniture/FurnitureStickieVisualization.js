var FurnitureStickieVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureStickieVisualization");
  }
  _stickieVisualizationData = null;
  initialize(roomObjectVisualizationData) {
    this._stickieVisualizationData =
      roomObjectVisualizationData instanceof FurnitureVisualizationData ? roomObjectVisualizationData : null;
    return super.initialize(roomObjectVisualizationData);
  }
  getSpriteColor(e, t, r) {
    return this._stickieVisualizationData == null
      ? ColorData.DEFAULT_COLOR
      : this._stickieVisualizationData.getColor(e, t, r);
  }
};
