var BadgeLayerOptions = class BadgeLayerOptions {
  static {
    __name(this, "BadgeLayerOptions");
  }
  _layerIndex = -1;
  _partIndex = -1;
  _colorIndex = -1;
  _gridX = -1;
  _gridY = -1;
  setGrid(position) {
    this._gridX = Math.floor(position % 3);
    this._gridY = Math.floor(position / 3);
  }
  clone() {
    let badgeLayerOptions = new BadgeLayerOptions();
    badgeLayerOptions._layerIndex = this._layerIndex;
    badgeLayerOptions._partIndex = this._partIndex;
    badgeLayerOptions._colorIndex = this._colorIndex;
    badgeLayerOptions._gridX = this._gridX;
    badgeLayerOptions._gridY = this._gridY;
    return badgeLayerOptions;
  }
  equalVisuals(badgeLayerOptions) {
    return !(
      badgeLayerOptions == null ||
      this._gridX !== badgeLayerOptions.gridX ||
      this._gridY !== badgeLayerOptions.gridY ||
      this._colorIndex !== badgeLayerOptions.colorIndex ||
      (this._layerIndex === 0 && badgeLayerOptions.layerIndex_ !== 0) ||
      (this._layerIndex !== 0 && badgeLayerOptions.layerIndex_ === 0)
    );
  }
  isGridEqual(badgeLayerOptions) {
    return badgeLayerOptions.gridX === this._gridX && badgeLayerOptions.gridY === this._gridY;
  }
  get layerIndex_() {
    return this._layerIndex;
  }
  set layerIndex_(layerIndex) {
    this._layerIndex = layerIndex;
  }
  get partIndex() {
    return this._partIndex;
  }
  set partIndex(partIndex) {
    this._partIndex = partIndex;
  }
  get colorIndex() {
    return this._colorIndex;
  }
  set colorIndex(colorIndex) {
    this._colorIndex = colorIndex;
  }
  get gridX() {
    return this._gridX;
  }
  set gridX(gridX) {
    this._gridX = gridX;
  }
  get gridY() {
    return this._gridY;
  }
  set gridY(gridY) {
    this._gridY = gridY;
  }
  get position() {
    return this.gridY * 3 + this.gridX;
  }
};
