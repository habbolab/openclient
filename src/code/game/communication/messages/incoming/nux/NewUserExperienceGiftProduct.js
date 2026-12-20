var NewUserExperienceGiftProduct = class {
  static {
    __name(this, "NewUserExperienceGiftProduct");
  }
  _productCode;
  _localizationKey;
  constructor(wrapper) {
    this._productCode = wrapper.readString();
    this._localizationKey = wrapper.readString() || null;
  }
  get productCode() {
    return this._productCode;
  }
  get localizationKey() {
    return this._localizationKey;
  }
};
