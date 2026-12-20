var CatalogWidgetMultiColoursEvent = class extends CatalogWidgetEvent {
  constructor(colours, backgroundAssetName, colourAssetName, chosenColourAssetName, o = false, d = false) {
    super(CatalogWidgetEventEnum.MULTI_COLOUR_ARRAY, o, d);
    this._colours = colours;
    this._backgroundAssetName = backgroundAssetName;
    this._colourAssetName = colourAssetName;
    this._chosenColourAssetName = chosenColourAssetName;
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
