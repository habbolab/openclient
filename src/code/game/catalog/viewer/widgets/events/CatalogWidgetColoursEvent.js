var CatalogWidgetColoursEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a, s, o = 0, d = false, c = false) {
    super(CatalogWidgetEventEnum.COLOUR_ARRAY, d, c);
    this._colours = t;
    this._backgroundAssetName = r;
    this._colourAssetName = a;
    this._chosenColourAssetName = s;
    this._index = o;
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
