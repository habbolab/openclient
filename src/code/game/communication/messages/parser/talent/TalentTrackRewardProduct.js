var TalentTrackRewardProduct = class {
  static {
    __name(this, "TalentTrackRewardProduct");
  }
  _productCode;
  _vipDays;
  constructor(wrapper) {
    this._productCode = wrapper.readString();
    this._vipDays = wrapper.readInteger();
  }
  get productCode() {
    return this._productCode;
  }
  get vipDays() {
    return this._vipDays;
  }
};
