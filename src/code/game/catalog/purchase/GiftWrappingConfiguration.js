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
  constructor(e) {
    let t = e?.getParser() ?? null;
    if (t != null) {
      this._isEnabled = t.isWrappingEnabled;
      this._price = t.wrappingPrice;
      this._stuffTypes = t.stuffTypes;
      this._boxTypes = t.boxTypes;
      this._ribbonTypes = t.ribbonTypes;
      this._defaultStuffTypes = t.defaultStuffTypes;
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
