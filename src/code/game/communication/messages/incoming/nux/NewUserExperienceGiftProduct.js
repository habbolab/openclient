var NewUserExperienceGiftProduct = class {
  static {
    __name(this, "NewUserExperienceGiftProduct");
  }
  _productCode;
  _localizationKey;
  constructor(e) {
    this._productCode = e.readString();
    this._localizationKey = e.readString() || null;
  }
  get productCode() {
    return this._productCode;
  }
  get localizationKey() {
    return this._localizationKey;
  }
};
