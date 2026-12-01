var PlaneDrawingData = class {
  static {
    __name(this, "PlaneDrawingData");
  }
  _z = 0;
  _cornerPoints = [];
  _color;
  _bottomAligned;
  _maskAssetNames;
  _maskAssetLocations;
  _maskAssetFlipHs;
  _maskAssetFlipVs;
  _assetNameColumns = [];
  constructor(e = null, t = 0, r = false) {
    this._maskAssetNames = e?.maskAssetNames ?? [];
    this._maskAssetLocations = e?.maskAssetLocations ?? [];
    this._maskAssetFlipHs = e?.maskAssetFlipHs ?? [];
    this._maskAssetFlipVs = e?.maskAssetFlipVs ?? [];
    this._color = t;
    this._bottomAligned = r;
  }
  addMask(e, t, r, a) {
    this._maskAssetNames.push(e);
    this._maskAssetLocations.push(t);
    this._maskAssetFlipHs.push(r);
    this._maskAssetFlipVs.push(a);
  }
  addAssetColumn(e) {
    this._assetNameColumns.push(e);
  }
  set z(e) {
    this._z = e;
  }
  get z() {
    return this._z;
  }
  set cornerPoints(e) {
    this._cornerPoints = e;
  }
  get cornerPoints() {
    return this._cornerPoints;
  }
  get color() {
    return this._color;
  }
  get maskAssetNames() {
    return this._maskAssetNames;
  }
  get maskAssetLocations() {
    return this._maskAssetLocations;
  }
  get maskAssetFlipHs() {
    return this._maskAssetFlipHs;
  }
  get maskAssetFlipVs() {
    return this._maskAssetFlipVs;
  }
  isBottomAligned() {
    return this._bottomAligned;
  }
  get assetNameColumns() {
    return this._assetNameColumns;
  }
};
