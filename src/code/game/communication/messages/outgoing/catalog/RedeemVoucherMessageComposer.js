var RedeemVoucherMessageComposer = class {
  static {
    __name(this, "RedeemVoucherMessageComposer");
  }
  _data = [];
  constructor(voucherCode) {
    this._data.push(voucherCode);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
