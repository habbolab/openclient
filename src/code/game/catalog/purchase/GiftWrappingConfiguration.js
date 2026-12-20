var GiftWrappingConfiguration = class {
  static {
    __name(this, "GiftWrappingConfiguration");
  }
  _isEnabled = false;
  _price = 0;
  _stuffTypes = [];
  _boxTypes = [];
  _ribbonTypes = [];
  _defaultStuffTypes = [];
  constructor(giftWrappingConfigurationEvent) {
    let parser = giftWrappingConfigurationEvent?.getParser() ?? null;
    if (parser != null) {
      this._isEnabled = parser.isWrappingEnabled;
      this._price = parser.wrappingPrice;
      this._stuffTypes = parser.stuffTypes;
      this._boxTypes = parser.boxTypes;
      this._ribbonTypes = parser.ribbonTypes;
      this._defaultStuffTypes = parser.defaultStuffTypes;
    }
  }
  get isEnabled() {
    return this._isEnabled;
  }
  get price() {
    return this._price;
  }
  get stuffTypes() {
    return this._stuffTypes;
  }
  get boxTypes() {
    return this._boxTypes;
  }
  get ribbonTypes() {
    return this._ribbonTypes;
  }
  get defaultStuffTypes() {
    return this._defaultStuffTypes;
  }
};
