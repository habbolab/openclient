var JsonPlaneDrawingData = class {
  static {
    __name(this, "JsonPlaneDrawingData");
  }
  _z = Number.NaN;
  _points = [];
  _color = 0;
  _masks = [];
  _isBottomAligned = false;
  _texCols = [];
  get z() {
    return this._z;
  }
  set z(e) {
    this._z = e;
  }
  get cornerPoints() {
    return this._points;
  }
  addCornerPoint(e, t) {
    this._points.push(new JsonPoint(e, t));
  }
  get masks() {
    return this._masks;
  }
  addMask(jsonMaskDrawingData) {
    this._masks.push(jsonMaskDrawingData);
  }
  get color() {
    return this._color;
  }
  set color(e) {
    this._color = e >>> 0;
  }
  get bottomAligned() {
    return this._isBottomAligned;
  }
  setBottomAligned(isBottomAligned) {
    this._isBottomAligned = isBottomAligned;
  }
  get texCols() {
    return this._texCols;
  }
  addTexCol(jsonTextureColumnData) {
    this._texCols.push(jsonTextureColumnData);
  }
  toJSON() {
    return {
      z: this._z,
      cornerPoints: this._points,
      color: this._color,
      masks: this._masks,
      bottomAligned: this._isBottomAligned,
      texCols: this._texCols,
    };
  }
};
