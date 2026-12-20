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
  constructor(planeDrawingData = null, color = 0, bottomAligned = false) {
    this._maskAssetNames = planeDrawingData?.maskAssetNames ?? [];
    this._maskAssetLocations = planeDrawingData?.maskAssetLocations ?? [];
    this._maskAssetFlipHs = planeDrawingData?.maskAssetFlipHs ?? [];
    this._maskAssetFlipVs = planeDrawingData?.maskAssetFlipVs ?? [];
    this._color = color;
    this._bottomAligned = bottomAligned;
  }
  addMask(maskAssetName, maskAssetLocation, maskAssetFlipH, maskAssetFlipV) {
    this._maskAssetNames.push(maskAssetName);
    this._maskAssetLocations.push(maskAssetLocation);
    this._maskAssetFlipHs.push(maskAssetFlipH);
    this._maskAssetFlipVs.push(maskAssetFlipV);
  }
  addAssetColumn(assetNameColumn) {
    this._assetNameColumns.push(assetNameColumn);
  }
  set z(e) {
    this._z = e;
  }
  get z() {
    return this._z;
  }
  set cornerPoints(cornerPoints) {
    this._cornerPoints = cornerPoints;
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
