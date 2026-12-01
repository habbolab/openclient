var CatalogWidgetMultiColoursEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(CatalogWidgetEventEnum.MULTI_COLOUR_ARRAY, o, d);
    this._colours = t;
    this._backgroundAssetName = r;
    this._colourAssetName = a;
    this._chosenColourAssetName = s;
  }
  static {
    __name(this, "CatalogWidgetMultiColoursEvent");
  }
  get colours() {
    return this._colours;
  }
  get backgroundAssetName() {
    return this._backgroundAssetName;
  }
  get colourAssetName() {
    return this._colourAssetName;
  }
  get chosenColourAssetName() {
    return this._chosenColourAssetName;
  }
};
