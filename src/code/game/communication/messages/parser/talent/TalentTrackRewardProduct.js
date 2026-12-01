var TalentTrackRewardProduct = class {
  static {
    __name(this, "TalentTrackRewardProduct");
  }
  _productCode;
  _vipDays;
  constructor(e) {
    this._productCode = e.readString();
    this._vipDays = e.readInteger();
  }
  get productCode() {
    return this._productCode;
  }
  get vipDays() {
    return this._vipDays;
  }
};
