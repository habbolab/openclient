var BadgeLayerOptions = class BadgeLayerOptions {
  static {
    __name(this, "BadgeLayerOptions");
  }
  _layerIndex = -1;
  _partIndex = -1;
  _colorIndex = -1;
  _gridX = -1;
  _gridY = -1;
  setGrid(e) {
    this._gridX = Math.floor(e % 3);
    this._gridY = Math.floor(e / 3);
  }
  clone() {
    let e = new BadgeLayerOptions();
    e._layerIndex = this._layerIndex;
    e._partIndex = this._partIndex;
    e._colorIndex = this._colorIndex;
    e._gridX = this._gridX;
    e._gridY = this._gridY;
    return e;
  }
  equalVisuals(e) {
    return !(
      e == null ||
      this._gridX !== e.gridX ||
      this._gridY !== e.gridY ||
      this._colorIndex !== e.colorIndex ||
      (this._layerIndex === 0 && e.layerIndex_ !== 0) ||
      (this._layerIndex !== 0 && e.layerIndex_ === 0)
    );
  }
  isGridEqual(e) {
    return e.gridX === this._gridX && e.gridY === this._gridY;
  }
  get layerIndex_() {
    return this._layerIndex;
  }
  set layerIndex_(e) {
    this._layerIndex = e;
  }
  get partIndex() {
    return this._partIndex;
  }
  set partIndex(e) {
    this._partIndex = e;
  }
  get colorIndex() {
    return this._colorIndex;
  }
  set colorIndex(e) {
    this._colorIndex = e;
  }
  get gridX() {
    return this._gridX;
  }
  set gridX(e) {
    this._gridX = e;
  }
  get gridY() {
    return this._gridY;
  }
  set gridY(e) {
    this._gridY = e;
  }
  get position() {
    return this.gridY * 3 + this.gridX;
  }
};
