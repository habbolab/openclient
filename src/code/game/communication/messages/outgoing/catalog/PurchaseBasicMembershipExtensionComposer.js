var PurchaseBasicMembershipExtensionComposer = class {
  static {
    __name(this, "PurchaseBasicMembershipExtensionComposer");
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
