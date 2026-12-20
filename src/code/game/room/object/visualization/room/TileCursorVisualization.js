var TileCursorVisualization = class extends AnimatedFurnitureVisualization {
  static {
    __name(this, "TileCursorVisualization");
  }
  _tileHeight = 0;
  get tileHeight() {
    return this._tileHeight;
  }
  set tileHeight(tileHeight) {
    this._tileHeight = tileHeight;
  }
  getSpriteYOffset(scale, direction, layerId) {
    return layerId === 1
      ? ((this.tileHeight = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.TILE_CURSOR_HEIGHT) ?? 0),
        -(this.tileHeight * (scale / 2)))
      : super.getSpriteYOffset(scale, direction, layerId);
  }
};
