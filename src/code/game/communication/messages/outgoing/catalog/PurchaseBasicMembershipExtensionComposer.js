var PurchaseBasicMembershipExtensionComposer = class {
  static {
    __name(this, "PurchaseBasicMembershipExtensionComposer");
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
