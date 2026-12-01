var PurchaseVipMembershipExtensionComposer = class {
  static {
    __name(this, "PurchaseVipMembershipExtensionComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
