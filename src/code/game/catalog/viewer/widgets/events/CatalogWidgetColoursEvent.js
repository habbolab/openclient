var CatalogWidgetColoursEvent = class extends CatalogWidgetEvent {
  constructor(
    colours,
    backgroundAssetName,
    colourAssetName,
    chosenColourAssetName,
    index = 0,
    bubbles = false,
    cancelable = false,
  ) {
    super(CatalogWidgetEventEnum.COLOUR_ARRAY, bubbles, cancelable);
    this._colours = colours;
    this._backgroundAssetName = backgroundAssetName;
    this._colourAssetName = colourAssetName;
    this._chosenColourAssetName = chosenColourAssetName;
    this._index = index;
  }
  static {
    __name(this, "CatalogWidgetColoursEvent");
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
  get index() {
    return this._index;
  }
};
