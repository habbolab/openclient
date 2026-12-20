var PurchaseVipMembershipExtensionComposer = class {
  static {
    __name(this, "PurchaseVipMembershipExtensionComposer");
  }
  _data = [];
  constructor(offerId) {
    this._data.push(offerId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
